"""Tests for the Google Places / Routes client."""
from __future__ import annotations

import re

import aiohttp
import pytest
from aioresponses import aioresponses

from custom_components.dine_out_planner.budget import BudgetExceeded, BudgetGuard, Priority, SkuClass
from custom_components.dine_out_planner.google_client import (
    FIELDS_DETAILS,
    GoogleAuthError,
    GoogleClient,
    GoogleQuotaError,
)

from .conftest import load_fixture

KEY = "SECRET-KEY-123"
DETAILS_URL = re.compile(r"^https://places\.googleapis\.com/v1/places/ChIJ_roma.*$")


@pytest.fixture
async def client(hass):
    guard = BudgetGuard(hass, {sku: 900 for sku in SkuClass})
    await guard.load()
    async with aiohttp.ClientSession() as session:
        yield GoogleClient(session, KEY, guard)


async def test_details_sends_field_mask_header(client):
    with aioresponses() as m:
        m.get(DETAILS_URL, payload=load_fixture("places_details.json"))
        data = await client.details("ChIJ_roma", Priority.CRITICAL)
        assert data["displayName"]["text"] == "Roma Ao Nang"
        call = list(m.requests.values())[0][0]
        assert call.kwargs["headers"]["X-Goog-FieldMask"] == FIELDS_DETAILS


async def test_api_key_only_in_header(client):
    with aioresponses() as m:
        m.get(DETAILS_URL, payload=load_fixture("places_details.json"))
        await client.details("ChIJ_roma", Priority.CRITICAL)
        (method, url), calls = next(iter(m.requests.items()))
        assert KEY not in str(url)
        assert calls[0].kwargs["headers"]["X-Goog-Api-Key"] == KEY


async def test_budget_blocks_raises_budget_exceeded(hass):
    guard = BudgetGuard(hass, {sku: 0 for sku in SkuClass})
    await guard.load()
    async with aiohttp.ClientSession() as session:
        c = GoogleClient(session, KEY, guard)
        with aioresponses() as m, pytest.raises(BudgetExceeded):
            await c.text_search("pizza", 8.0, 98.8, 5000, None, False)
            assert not m.requests


async def test_budget_recorded_after_success_only(client):
    with aioresponses() as m:
        m.get(DETAILS_URL, status=500)
        with pytest.raises(Exception):
            await client.details("ChIJ_roma", Priority.CRITICAL)
    assert client.budget.usage()["details"]["count"] == 0
    with aioresponses() as m:
        m.get(DETAILS_URL, payload=load_fixture("places_details.json"))
        await client.details("ChIJ_roma", Priority.CRITICAL)
    assert client.budget.usage()["details"]["count"] == 1


async def test_403_raises_auth_error(client):
    with aioresponses() as m:
        m.get(DETAILS_URL, status=403, payload={"error": {"message": "denied"}})
        with pytest.raises(GoogleAuthError):
            await client.details("ChIJ_roma", Priority.CRITICAL)


async def test_429_raises_quota_error(client):
    with aioresponses() as m:
        m.get(DETAILS_URL, status=429)
        with pytest.raises(GoogleQuotaError):
            await client.details("ChIJ_roma", Priority.CRITICAL)


async def test_text_search_returns_places(client):
    with aioresponses() as m:
        m.post("https://places.googleapis.com/v1/places:searchText", payload=load_fixture("text_search.json"))
        res = await client.text_search("italian", 8.03, 98.82, 5000, "italian_restaurant", True)
        assert [p["id"] for p in res] == ["ChIJ_roma", "ChIJ_pasta"]
        body = list(m.requests.values())[0][0].kwargs["json"]
        assert body["includedType"] == "italian_restaurant"
        assert body["openNow"] is True
        assert body["locationBias"]["circle"]["radius"] == 5000


async def test_matrix_parses_delay_and_traffic_level(client):
    with aioresponses() as m:
        m.post("https://routes.googleapis.com/distanceMatrix/v2:computeRouteMatrix", payload=load_fixture("route_matrix.json"))
        res = await client.route_matrix((8.0, 98.8), ["a", "b", "c"], "DRIVE", Priority.NORMAL)
    assert res["a"].duration_s == 1320
    assert res["a"].delay_s == 240
    assert res["a"].traffic_level == "yellow"
    assert res["b"].traffic_level == "green"
    assert "c" not in res
    assert client.budget.usage()["matrix"]["count"] == 3


async def test_route_with_departure(client):
    with aioresponses() as m:
        m.post("https://routes.googleapis.com/directions/v2:computeRoutes", payload=load_fixture("compute_route.json"))
        info = await client.route((8.0, 98.8), "ChIJ_roma", "DRIVE", None, Priority.CRITICAL)
    assert info.delay_s == 500
    assert info.traffic_level == "red"


async def test_resolve_short_maps_link(client):
    with aioresponses() as m:
        m.get(
            "https://maps.app.goo.gl/abc",
            status=302,
            headers={"Location": "https://www.google.com/maps/place/Roma+Ao+Nang/@8.0335,98.8231,17z/data=!3m1"},
        )
        m.get(re.compile(r"^https://www\.google\.com/maps/place/.*"), status=200, body="ok")
        m.post("https://places.googleapis.com/v1/places:searchText", payload=load_fixture("text_search.json"))
        assert await client.resolve_maps_link("https://maps.app.goo.gl/abc") == "ChIJ_roma"


async def test_resolve_link_with_place_id(client):
    url = "https://www.google.com/maps/search/?api=1&query=Roma&query_place_id=ChIJ_direct"
    assert await client.resolve_maps_link(url) == "ChIJ_direct"


async def test_photo_url_has_no_key(client):
    with aioresponses() as m:
        m.get(re.compile(r"^https://places\.googleapis\.com/v1/places/ChIJ_roma/photos/AbC123/media.*"),
              payload={"name": "x", "photoUri": "https://lh3.googleusercontent.com/p/abc"})
        url = await client.photo_url("places/ChIJ_roma/photos/AbC123")
    assert url == "https://lh3.googleusercontent.com/p/abc"
    assert KEY not in url


async def test_name_only_link_is_biased_to_home(client):
    client.home = (8.03, 98.82)
    with aioresponses() as m:
        m.post("https://places.googleapis.com/v1/places:searchText", payload=load_fixture("text_search.json"))
        assert await client.resolve_maps_link("https://www.google.com/maps/search/?api=1&query=Roma") == "ChIJ_roma"
        body = list(m.requests.values())[0][0].kwargs["json"]
    assert body["locationBias"]["circle"]["center"] == {"latitude": 8.03, "longitude": 98.82}


async def test_lowercase_travel_mode_is_sent_uppercase(client):
    with aioresponses() as m:
        m.post("https://routes.googleapis.com/distanceMatrix/v2:computeRouteMatrix", payload=load_fixture("route_matrix.json")[:1])
        await client.route_matrix((8.0, 98.8), ["a"], "two_wheeler", Priority.NORMAL)
        body = list(m.requests.values())[0][0].kwargs["json"]
    assert body["travelMode"] == "TWO_WHEELER"
    assert body["routingPreference"] == "TRAFFIC_AWARE"


def test_translation_keys_are_lowercase():
    import json
    from pathlib import Path

    for f in ("strings.json", "translations/en.json"):
        data = json.loads((Path("custom_components/dine_out_planner") / f).read_text())
        for opts in (s["options"] for s in data["selector"].values()):
            assert all(k == k.lower() for k in opts), opts
