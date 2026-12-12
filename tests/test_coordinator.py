"""Tests for the coordinator."""
from __future__ import annotations

import re
from datetime import timedelta

import pytest
from aioresponses import aioresponses
from homeassistant.helpers import issue_registry as ir
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.dine_out_planner.budget import BudgetGuard, SkuClass
from custom_components.dine_out_planner.const import CONF_API_KEY, DOMAIN
from custom_components.dine_out_planner.coordinator import DineOutCoordinator
from custom_components.dine_out_planner.favourites import Favourite, FavouriteStore
from custom_components.dine_out_planner.google_client import GoogleClient
from custom_components.dine_out_planner.hours import Status
from custom_components.dine_out_planner.options import get_options
from custom_components.dine_out_planner.runtime import DineOutRuntime

from .conftest import load_fixture
from .hours_helpers import daily_current

DETAILS = re.compile(r"^https://places\.googleapis\.com/v1/places/.*")
MATRIX = "https://routes.googleapis.com/distanceMatrix/v2:computeRouteMatrix"


def details_open_now():
    d = load_fixture("places_details.json")
    today = dt_util.now().astimezone(dt_util.get_time_zone("Asia/Bangkok")).date()
    d["currentOpeningHours"] = daily_current(today - timedelta(days=1), 0, 23, days=3)
    d["currentOpeningHours"]["periods"] = [
        {"open": {**p["open"], "hour": 0}, "close": {**p["close"], "hour": 23, "minute": 59}} for p in d["currentOpeningHours"]["periods"]
    ]
    return d


@pytest.fixture
async def coord(hass):
    hass.config.latitude, hass.config.longitude = 8.03, 98.82
    entry = MockConfigEntry(domain=DOMAIN, data={CONF_API_KEY: "k"}, options={})
    entry.add_to_hass(hass)
    budget = BudgetGuard(hass, {s: 900 for s in SkuClass})
    await budget.load()
    store = FavouriteStore(hass)
    await store.load()
    await store.add(Favourite("ChIJ_roma", "Roma", "italian", None, None, 0))
    from homeassistant.helpers.aiohttp_client import async_get_clientsession

    rt = DineOutRuntime(budget, store, GoogleClient(async_get_clientsession(hass), "k", budget))
    c = DineOutCoordinator(hass, entry, rt, get_options({}))
    yield c
    c.async_shutdown_listeners()


async def test_refresh_details_then_tick_without_api_calls(coord):
    with aioresponses() as m:
        m.get(DETAILS, payload=details_open_now())
        await coord.refresh_details()
    with aioresponses() as m:
        coord.tick()
        assert not m.requests
    assert coord.data.hours["ChIJ_roma"].status in (Status.OPEN, Status.CLOSING_SOON)


async def test_routes_throttled_within_10_min(coord):
    with aioresponses() as m:
        m.get(DETAILS, payload=details_open_now())
        await coord.refresh_details()
        m.post(MATRIX, payload=load_fixture("route_matrix.json")[:1], repeat=True)
        assert await coord.refresh_routes() is True
        assert await coord.refresh_routes() is False
        assert await coord.refresh_routes(force=True) is True
    assert coord.data.routes["ChIJ_roma"].duration_s == 1320


async def test_routes_skip_favourites_outside_radius(coord):
    far = details_open_now()
    far["location"] = {"latitude": 13.75, "longitude": 100.5}  # Bangkok, > 30 km
    with aioresponses() as m:
        m.get(DETAILS, payload=far)
        await coord.refresh_details()
        assert await coord.refresh_routes() is False
        assert not [k for k in m.requests if k[0] == "POST"]


async def test_move_over_1km_triggers_routes_only_if_card_active(coord, hass):
    with aioresponses() as m:
        m.get(DETAILS, payload=details_open_now())
        await coord.refresh_details()
        m.post(MATRIX, payload=load_fixture("route_matrix.json")[:1], repeat=True)
        await coord.refresh_routes()
        coord._routes_at = dt_util.utcnow() - timedelta(minutes=6)
        hass.states.async_set("person.magnus", "not_home", {"latitude": 8.06, "longitude": 98.82})
        coord.tick()
        await hass.async_block_till_done()
        posts = [k for k in m.requests if k[0] == "POST"]
        assert len(m.requests[posts[0]]) == 1  # card not active: no extra call
        coord.note_card_active()
        coord.tick()
        await hass.async_block_till_done()
        assert len(m.requests[posts[0]]) == 2


async def test_google_error_keeps_last_data(coord):
    with aioresponses() as m:
        m.get(DETAILS, payload=details_open_now())
        await coord.refresh_details()
    with aioresponses() as m:
        m.get(DETAILS, status=500)
        await coord.refresh_details()
    assert coord.data.details["ChIJ_roma"]["displayName"]["text"] == "Roma Ao Nang"
    assert coord.last_update_success is True


async def test_auth_error_creates_repair_issue(coord, hass):
    with aioresponses() as m:
        m.get(DETAILS, status=403)
        await coord.refresh_details()
    assert ir.async_get(hass).async_get_issue(DOMAIN, "invalid_api_key") is not None
    with aioresponses() as m:
        m.get(DETAILS, payload=details_open_now())
        await coord.refresh_details()
    assert ir.async_get(hass).async_get_issue(DOMAIN, "invalid_api_key") is None


async def test_unavailable_after_24h_without_success(coord, freezer):
    with aioresponses() as m:
        m.get(DETAILS, payload=details_open_now())
        await coord.refresh_details()
    freezer.tick(timedelta(hours=25))
    with aioresponses() as m:
        m.get(DETAILS, status=500)
        await coord.refresh_details()
    assert coord.last_update_success is False


async def test_permanently_closed_fires_event_once(coord, hass):
    events = []
    hass.bus.async_listen(f"{DOMAIN}_favourite_closed_permanently", events.append)
    closed = details_open_now()
    closed["businessStatus"] = "CLOSED_PERMANENTLY"
    with aioresponses() as m:
        m.get(DETAILS, payload=closed, repeat=True)
        await coord.refresh_details()
        await coord.refresh_details()
    await hass.async_block_till_done()
    assert len(events) == 1


async def test_details_not_persisted_to_store(coord, hass, hass_storage):
    with aioresponses() as m:
        m.get(DETAILS, payload=details_open_now())
        await coord.refresh_details()
    await coord.runtime.store.async_save()
    await coord.runtime.budget.async_save()
    for key, value in hass_storage.items():
        if key.startswith(DOMAIN):
            assert "displayName" not in str(value)
            assert "currentOpeningHours" not in str(value)


async def test_failed_route_refresh_not_retried_every_minute(coord, hass):
    with aioresponses() as m:
        m.get(DETAILS, payload=details_open_now())
        await coord.refresh_details()
        m.post(MATRIX, payload=load_fixture("route_matrix.json")[:1])
        await coord.refresh_routes()
        m.post(MATRIX, status=500, repeat=True)
        coord._routes_at = dt_util.utcnow() - timedelta(minutes=6)
        coord.note_card_active()
        hass.states.async_set("person.magnus", "not_home", {"latitude": 8.06, "longitude": 98.82})
        for _ in range(3):
            coord.tick()
            await hass.async_block_till_done()
        posts = [k for k in m.requests if k[0] == "POST"]
        assert len(m.requests[posts[0]]) == 2  # first success + one failed retry, not three


async def test_minute_timer_runs_in_event_loop(coord):
    from homeassistant.core import is_callback

    assert is_callback(coord._on_minute)


def details_closed_for_days():
    """Closed now and for the next day, so no live traffic is needed."""
    d = load_fixture("places_details.json")
    today = dt_util.now().astimezone(dt_util.get_time_zone("Asia/Bangkok")).date()
    d["currentOpeningHours"] = daily_current(today + timedelta(days=2), 10, 11, days=1)
    d.pop("regularOpeningHours", None)
    return d


async def test_routes_only_for_places_open_now_or_soon(coord):
    import json

    await coord.runtime.store.add(Favourite("ChIJ_shut", "Shut", "thai", None, None, 1))
    with aioresponses() as m:
        m.get(DETAILS, payload=details_open_now())
        m.get(DETAILS, payload=details_closed_for_days())
        await coord.refresh_details()
        m.post(MATRIX, payload=load_fixture("route_matrix.json")[:1])
        assert await coord.refresh_routes() is True
        body = [c.kwargs["json"] for k, calls in m.requests.items() if k[0] == "POST" for c in calls][0]
    assert len(body["destinations"]) == 1
    assert "ChIJ_roma" in json.dumps(body)


async def test_routes_throttle_is_30_minutes(coord):
    with aioresponses() as m:
        m.get(DETAILS, payload=details_open_now())
        await coord.refresh_details()
        m.post(MATRIX, payload=load_fixture("route_matrix.json")[:1], repeat=True)
        assert await coord.refresh_routes() is True
        coord._routes_at = dt_util.utcnow() - timedelta(minutes=20)
        assert await coord.refresh_routes() is False
        coord._routes_at = dt_util.utcnow() - timedelta(minutes=31)
        assert await coord.refresh_routes() is True


async def test_routes_paced_over_the_month(coord):
    import calendar

    now = dt_util.now()
    days = calendar.monthrange(now.year, now.month)[1]
    budget = coord.runtime.budget
    budget._counts[SkuClass.MATRIX] = int(900 * now.day / days)  # today's share is used up
    with aioresponses() as m:
        m.get(DETAILS, payload=details_open_now())
        await coord.refresh_details()
        m.post(MATRIX, payload=load_fixture("route_matrix.json")[:1], repeat=True)
        assert await coord.refresh_routes() is False
        assert not [k for k in m.requests if k[0] == "POST"]


async def test_move_trigger_waits_5_minutes_between_calls(coord, hass):
    with aioresponses() as m:
        m.get(DETAILS, payload=details_open_now())
        await coord.refresh_details()
        m.post(MATRIX, payload=load_fixture("route_matrix.json")[:1], repeat=True)
        await coord.refresh_routes()
        coord.note_card_active()
        coord._routes_at = dt_util.utcnow() - timedelta(minutes=2)
        hass.states.async_set("person.magnus", "not_home", {"latitude": 8.06, "longitude": 98.82})
        coord.tick()
        await hass.async_block_till_done()
        posts = [k for k in m.requests if k[0] == "POST"]
        assert len(m.requests[posts[0]]) == 1  # moved, but the last call was 2 min ago
        coord._routes_at = dt_util.utcnow() - timedelta(minutes=6)
        coord.tick()
        await hass.async_block_till_done()
        assert len(m.requests[posts[0]]) == 2


def _coord_with(hass, rt, **opts):
    entry = hass.config_entries.async_entries(DOMAIN)[0]
    return DineOutCoordinator(hass, entry, rt, get_options(opts))


async def test_keep_data_survives_restart_without_api_calls(coord, hass, hass_storage):
    coord.options = get_options({"keep_data": True})
    with aioresponses() as m:
        m.get(DETAILS, payload=details_open_now())
        await coord.async_start()
    await coord.async_flush_cache()
    coord.async_shutdown_listeners()
    assert f"{DOMAIN}.cache" in hass_storage

    again = _coord_with(hass, coord.runtime, keep_data=True)
    with aioresponses() as m:
        await again.async_start()
        assert not m.requests  # opening hours came from the local copy
    assert again.data.hours["ChIJ_roma"].status in (Status.OPEN, Status.CLOSING_SOON)
    again.async_shutdown_listeners()


async def test_keep_data_refetches_after_the_daily_refresh_time(coord, hass, hass_storage):
    coord.options = get_options({"keep_data": True})
    with aioresponses() as m:
        m.get(DETAILS, payload=details_open_now())
        await coord.async_start()
    await coord.async_flush_cache()
    coord.async_shutdown_listeners()
    data = hass_storage[f"{DOMAIN}.cache"]["data"]
    data["fetched_at"]["ChIJ_roma"] = (dt_util.utcnow() - timedelta(days=2)).isoformat()

    again = _coord_with(hass, coord.runtime, keep_data=True)
    with aioresponses() as m:
        m.get(DETAILS, payload=details_open_now())
        await again.async_start()
        assert len([k for k in m.requests if k[0] == "GET"]) == 1
    again.async_shutdown_listeners()


async def test_keep_data_off_removes_the_local_copy(coord, hass, hass_storage):
    coord.options = get_options({"keep_data": True})
    with aioresponses() as m:
        m.get(DETAILS, payload=details_open_now())
        await coord.async_start()
    await coord.async_flush_cache()
    coord.async_shutdown_listeners()
    assert f"{DOMAIN}.cache" in hass_storage

    off = _coord_with(hass, coord.runtime)
    with aioresponses() as m:
        m.get(DETAILS, payload=details_open_now())
        await off.async_start()
    off.async_shutdown_listeners()
    await hass.async_block_till_done()
    assert f"{DOMAIN}.cache" not in hass_storage


async def test_keep_data_also_keeps_todays_photo_link(coord, hass, hass_storage):
    from custom_components.dine_out_planner import api

    coord.options = get_options({"keep_data": True})
    coord.runtime.coordinator = coord
    det = details_open_now()
    det["photos"] = [{"name": "places/x/photos/1"}]
    with aioresponses() as m:
        m.get(DETAILS, payload=det)
        await coord.async_start()
        m.get(re.compile(r".*/media.*"), payload={"photoUri": "https://lh3.googleusercontent.com/p"})
        assert await api.photo(coord.runtime, "ChIJ_roma") == "https://lh3.googleusercontent.com/p"
    await coord.async_flush_cache()
    coord.async_shutdown_listeners()

    coord.runtime.extra.clear()
    again = _coord_with(hass, coord.runtime, keep_data=True)
    coord.runtime.coordinator = again
    with aioresponses() as m:
        await again.async_start()
        assert await api.photo(coord.runtime, "ChIJ_roma") == "https://lh3.googleusercontent.com/p"
        assert not m.requests
    again.async_shutdown_listeners()
