"""Tests for sensor and binary_sensor entities."""
from __future__ import annotations

import re

import pytest
from aioresponses import aioresponses
from homeassistant.helpers import device_registry as dr
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.dine_out_planner.const import CONF_API_KEY, DOMAIN
from custom_components.dine_out_planner.favourites import Favourite
from custom_components.dine_out_planner.hours import Status

from .conftest import load_fixture

KEY = "SUPER-SECRET-KEY"
DETAILS = re.compile(r"^https://places\.googleapis\.com/v1/places/.*")


def favs(*names):
    return {
        "version": 1,
        "minor_version": 1,
        "key": f"{DOMAIN}.favourites",
        "data": {"favourites": [{"place_id": f"id_{n}", "name": n, "cuisine": "thai", "own_link": None, "note": None, "order": i} for i, n in enumerate(names)]},
    }


@pytest.fixture
async def setup(hass, hass_storage):
    hass_storage[f"{DOMAIN}.favourites"] = favs("Roma Ao Nang", "Hom Dee Noodles")
    entry = MockConfigEntry(domain=DOMAIN, unique_id=DOMAIN, data={CONF_API_KEY: KEY}, options={})
    entry.add_to_hass(hass)
    with aioresponses() as m:
        m.get(DETAILS, payload=load_fixture("places_details.json"), repeat=True)
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()
        yield entry, m


async def test_entities_created_per_favourite(hass, setup):
    for slug in ("roma_ao_nang", "hom_dee_noodles"):
        assert hass.states.get(f"binary_sensor.dop_{slug}_open") is not None
        assert hass.states.get(f"sensor.dop_{slug}_status") is not None
        assert hass.states.get(f"sensor.dop_{slug}_travel_time") is not None
    assert hass.states.get("sensor.dine_out_planner_api_usage") is not None


async def test_added_favourite_creates_entities(hass, setup):
    entry, _ = setup
    await entry.runtime_data.store.add(Favourite("id_new", "Pizza Place", "pizza", None, None, 0))
    await hass.async_block_till_done()
    assert hass.states.get("binary_sensor.dop_pizza_place_open") is not None


async def test_removed_favourite_removes_device(hass, setup):
    entry, _ = setup
    devreg = dr.async_get(hass)
    assert devreg.async_get_device(identifiers={(DOMAIN, "id_Roma Ao Nang")}) is not None
    await entry.runtime_data.store.remove("id_Roma Ao Nang")
    await hass.async_block_till_done()
    assert devreg.async_get_device(identifiers={(DOMAIN, "id_Roma Ao Nang")}) is None
    assert hass.states.get("binary_sensor.dop_roma_ao_nang_open") is None


async def test_status_enum_options(hass, setup):
    st = hass.states.get("sensor.dop_roma_ao_nang_status")
    assert st.attributes["options"] == [str(s) for s in Status]
    assert st.state in [str(s) for s in Status]


async def test_no_api_key_in_any_attribute(hass, setup):
    for st in hass.states.async_all():
        assert KEY not in str(st.attributes)
        assert KEY not in st.state


async def test_planner_sensors_exist(hass, setup):
    assert hass.states.get("sensor.dine_out_planner_next_dine_out").state == "none"
    assert hass.states.get("sensor.dine_out_planner_leave_by") is not None
