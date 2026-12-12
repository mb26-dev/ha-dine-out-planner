"""Tests for the websocket API and services."""
from __future__ import annotations

import re

import pytest
from aioresponses import aioresponses
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.dine_out_planner.const import CONF_API_KEY, DOMAIN

from .conftest import load_fixture

KEY = "WS-SECRET-KEY"
DETAILS = re.compile(r"^https://places\.googleapis\.com/v1/places/[^:]*$")
SEARCH = "https://places.googleapis.com/v1/places:searchText"


@pytest.fixture
async def setup(hass, hass_storage):
    hass.config.latitude, hass.config.longitude = 8.03, 98.82
    hass_storage[f"{DOMAIN}.favourites"] = {
        "version": 1,
        "minor_version": 1,
        "key": f"{DOMAIN}.favourites",
        "data": {"favourites": [{"place_id": "ChIJ_roma", "name": "Roma Ao Nang", "cuisine": "italian", "own_link": None, "note": "terrace", "order": 0}]},
    }
    entry = MockConfigEntry(domain=DOMAIN, unique_id=DOMAIN, data={CONF_API_KEY: KEY}, options={})
    entry.add_to_hass(hass)
    with aioresponses(passthrough=["http://127.0.0.1"]) as m:
        m.get(DETAILS, payload=load_fixture("places_details.json"), repeat=True)
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()
        yield entry, m


async def test_ws_state_shape(hass, setup, hass_ws_client):
    ws = await hass_ws_client(hass)
    await ws.send_json({"id": 1, "type": "dine_out_planner/state"})
    msg = await ws.receive_json()
    assert msg["success"]
    r = msg["result"]
    assert set(r) >= {"origin", "favourites", "next_event", "budget", "cuisines", "nav_app", "travel_mode"}
    assert r["travel_mode"] == "drive"
    fav = r["favourites"][0]
    assert set(fav) >= {"place_id", "name", "cuisine", "note", "hours", "week", "rating", "rating_count", "route", "links", "photo", "distance_km"}
    assert len(fav["week"]) == 7
    assert fav["links"]["nav_google"].startswith("https://www.google.com/maps/dir/?api=1")
    assert fav["links"]["reserve_kind"] == "call"
    assert r["origin"]["source"] == "home_fallback"


async def test_ws_state_contains_no_api_key(hass, setup, hass_ws_client):
    ws = await hass_ws_client(hass)
    await ws.send_json({"id": 1, "type": "dine_out_planner/state"})
    msg = await ws.receive_json()
    assert KEY not in str(msg)


async def test_ws_search_marks_favourites(hass, setup, hass_ws_client):
    _, m = setup
    m.post(SEARCH, payload=load_fixture("text_search.json"))
    ws = await hass_ws_client(hass)
    await ws.send_json({"id": 1, "type": "dine_out_planner/search", "query": "pasta", "open_now": False, "radius_km": 5})
    msg = await ws.receive_json()
    assert msg["success"], msg
    res = msg["result"]["results"]
    assert [r["is_favourite"] for r in res] == [True, False]
    assert res[0]["cuisine"] == "italian"
    assert res[0]["distance_km"] < 1


async def test_ws_search_blocked_by_budget_returns_error_code_budget(hass, setup, hass_ws_client):
    entry, _ = setup
    entry.runtime_data.budget.set_limits({"search": 0})
    ws = await hass_ws_client(hass)
    await ws.send_json({"id": 1, "type": "dine_out_planner/search", "query": "pizza", "open_now": False, "radius_km": 5})
    msg = await ws.receive_json()
    assert not msg["success"]
    assert msg["error"]["code"] == "budget"


async def test_ws_add_and_remove_favourite(hass, setup, hass_ws_client):
    entry, m = setup
    ws = await hass_ws_client(hass)
    await ws.send_json({"id": 1, "type": "dine_out_planner/favourite/add", "place_id": "ChIJ_new", "name": "New Place", "cuisine": "thai"})
    msg = await ws.receive_json()
    assert msg["success"]
    assert entry.runtime_data.store.get("ChIJ_new") is not None
    await ws.send_json({"id": 2, "type": "dine_out_planner/favourite/remove", "place_id": "ChIJ_new"})
    assert (await ws.receive_json())["success"]
    assert entry.runtime_data.store.get("ChIJ_new") is None


async def test_ws_subscribe_pushes_state(hass, setup, hass_ws_client):
    entry, _ = setup
    ws = await hass_ws_client(hass)
    await ws.send_json({"id": 1, "type": "dine_out_planner/subscribe"})
    first = await ws.receive_json()
    assert first["success"]
    event = await ws.receive_json()
    assert event["type"] == "event" and "favourites" in event["event"]
    entry.runtime_data.coordinator.tick()
    event = await ws.receive_json()
    assert event["type"] == "event"


async def test_service_search_returns_response(hass, setup):
    _, m = setup
    m.post(SEARCH, payload=load_fixture("text_search.json"))
    resp = await hass.services.async_call(DOMAIN, "search", {"query": "italian"}, blocking=True, return_response=True)
    assert resp["results"][0]["place_id"] == "ChIJ_roma"


async def test_ws_update_rejects_unknown_cuisine(hass, setup, hass_ws_client):
    ws = await hass_ws_client(hass)
    await ws.send_json({"id": 1, "type": "dine_out_planner/favourite/update", "place_id": "ChIJ_roma", "cuisine": ""})
    msg = await ws.receive_json()
    assert not msg["success"]


async def test_service_check_calendar_wraps_google_errors(hass, setup):
    from homeassistant.exceptions import HomeAssistantError

    from custom_components.dine_out_planner.google_client import GoogleAuthError

    entry, _ = setup

    async def boom():
        raise GoogleAuthError("HTTP 403")

    entry.runtime_data.planner.scan = boom
    with pytest.raises(HomeAssistantError):
        await hass.services.async_call(DOMAIN, "check_calendar", {}, blocking=True)


async def test_ws_search_drops_results_outside_the_radius(hass, setup, hass_ws_client):
    _, m = setup
    m.post(SEARCH, payload=load_fixture("text_search.json"))
    ws = await hass_ws_client(hass)
    await ws.send_json({"id": 1, "type": "dine_out_planner/search", "query": "pasta", "open_now": False, "radius_km": 1})
    msg = await ws.receive_json()
    assert msg["success"], msg
    assert [r["name"] for r in msg["result"]["results"]] == ["Roma Ao Nang"]
