"""Tests for favourites store and cuisine mapping."""
from __future__ import annotations

from custom_components.dine_out_planner.const import DOMAIN
from custom_components.dine_out_planner.cuisine import from_place_types, match_query
from custom_components.dine_out_planner.favourites import Favourite, FavouriteStore

ALLOWED = {"place_id", "name", "cuisine", "own_link", "note", "order"}


class FakeClient:
    """Resolves link N to place id pN and returns minimal details."""

    def __init__(self):
        self.detail_calls = 0

    async def resolve_maps_link(self, url):
        return None if "bad" in url else "p" + url.rsplit("/", 1)[-1]

    async def details(self, place_id, priority):
        self.detail_calls += 1
        return {"id": place_id, "displayName": {"text": f"Place {place_id}"}, "types": ["thai_restaurant", "restaurant"], "rating": 4.5}


async def test_store_persists_only_allowed_fields(hass, hass_storage):
    store = FavouriteStore(hass)
    await store.load()
    await store.add(Favourite("p1", "Roma", "italian", None, None, 0))
    await store.async_save()
    saved = hass_storage[f"{DOMAIN}.favourites"]["data"]["favourites"]
    assert set(saved[0]) <= ALLOWED


async def test_store_roundtrip_and_update(hass):
    store = FavouriteStore(hass)
    await store.load()
    await store.add(Favourite("p1", "Roma", "italian", None, None, 0))
    await store.add(Favourite("p2", "Hom Dee", "thai", None, None, 1))
    await store.update("p1", own_link="https://line.me/x", note="ask for terrace")
    await store.reorder(["p2", "p1"])
    await store.remove("p2")
    again = FavouriteStore(hass)
    await store.async_save()
    favs = await again.load()
    assert [f.place_id for f in favs] == ["p1"]
    assert favs[0].own_link == "https://line.me/x"


async def test_add_duplicate_is_ignored(hass):
    store = FavouriteStore(hass)
    await store.load()
    await store.add(Favourite("p1", "Roma", "italian", None, None, 0))
    await store.add(Favourite("p1", "Roma 2", "italian", None, None, 0))
    assert len(store.favourites) == 1


async def test_import_links_resolves_six(hass):
    store = FavouriteStore(hass)
    await store.load()
    client = FakeClient()
    urls = [f"https://maps.app.goo.gl/{i}" for i in range(6)] + ["https://maps.app.goo.gl/bad"]
    added = await store.import_links(urls, client)
    assert len(added) == 6
    assert added[0].name == "Place p0"
    assert added[0].cuisine == "thai"
    assert [f.order for f in store.favourites] == list(range(6))


def test_match_query_synonym():
    assert match_query("pasta").tag == "italian"
    assert match_query("Sushi near me").tag == "sushi"
    assert match_query("Hom Dee Noodles") is None


def test_from_place_types():
    assert from_place_types(["steak_house", "restaurant"]) == "steak"
    assert from_place_types(["restaurant", "food"]) == "restaurant"


async def test_update_rejects_javascript_link(hass):
    import pytest

    store = FavouriteStore(hass)
    await store.load()
    await store.add(Favourite("p1", "Roma", "italian", None, None, 0))
    with pytest.raises(ValueError):
        await store.update("p1", own_link="javascript:alert(1)")
    await store.update("p1", own_link="https://line.me/x")
    assert store.get("p1").own_link == "https://line.me/x"
