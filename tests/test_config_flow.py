"""Tests for config and options flow."""
from __future__ import annotations

import re

from aioresponses import aioresponses
from homeassistant import config_entries
from homeassistant.data_entry_flow import FlowResultType
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.dine_out_planner.const import CONF_API_KEY, CONF_PERSONS, DEFAULT_PERSONS, DOMAIN

from .conftest import load_fixture

SEARCH = "https://places.googleapis.com/v1/places:searchText"


async def test_invalid_key_shows_error(hass):
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
    with aioresponses() as m:
        m.post(SEARCH, status=403)
        result = await hass.config_entries.flow.async_configure(result["flow_id"], {CONF_API_KEY: "bad"})
    assert result["type"] is FlowResultType.FORM
    assert result["errors"]["base"] == "invalid_auth"


async def test_valid_key_creates_entry(hass):
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
    with aioresponses() as m:
        m.post(SEARCH, payload={"places": []})
        result = await hass.config_entries.flow.async_configure(result["flow_id"], {CONF_API_KEY: "good"})
        await hass.async_block_till_done()
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["data"] == {CONF_API_KEY: "good"}


async def test_options_defaults_persons_magnus_bow(hass):
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
    with aioresponses() as m:
        m.post(SEARCH, payload={"places": []})
        result = await hass.config_entries.flow.async_configure(result["flow_id"], {CONF_API_KEY: "good"})
        await hass.async_block_till_done()
    entry = hass.config_entries.async_entries(DOMAIN)[0]
    assert entry.options[CONF_PERSONS] == DEFAULT_PERSONS


async def test_single_instance_only(hass):
    MockConfigEntry(domain=DOMAIN, unique_id=DOMAIN, data={CONF_API_KEY: "x"}).add_to_hass(hass)
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "already_configured"


async def test_import_links_step_adds_favourites(hass):
    entry = MockConfigEntry(domain=DOMAIN, unique_id=DOMAIN, data={CONF_API_KEY: "x"}, options={})
    entry.add_to_hass(hass)
    with aioresponses() as m:
        m.get(re.compile(r"^https://places\.googleapis\.com/v1/places/.*"), payload=load_fixture("places_details.json"), repeat=True)
        m.post(re.compile(r"^https://routes\.googleapis\.com/.*"), payload=[], repeat=True)
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()
        result = await hass.config_entries.options.async_init(entry.entry_id)
        assert result["type"] is FlowResultType.MENU
        result = await hass.config_entries.options.async_configure(result["flow_id"], {"next_step_id": "import_links"})
        result = await hass.config_entries.options.async_configure(
            result["flow_id"],
            {"links": "https://www.google.com/maps/search/?api=1&query=Roma&query_place_id=ChIJ_roma\n"},
        )
        await hass.async_block_till_done()
    assert result["type"] is FlowResultType.CREATE_ENTRY
    favs = entry.runtime_data.store.favourites
    assert [f.place_id for f in favs] == ["ChIJ_roma"]
    assert favs[0].cuisine == "italian"


async def test_edit_favourite_rejects_javascript_link(hass, hass_storage):
    hass_storage[f"{DOMAIN}.favourites"] = {
        "version": 1, "minor_version": 1, "key": f"{DOMAIN}.favourites",
        "data": {"favourites": [{"place_id": "p1", "name": "Roma", "cuisine": "italian", "own_link": None, "note": None, "order": 0}]},
    }
    entry = MockConfigEntry(domain=DOMAIN, unique_id=DOMAIN, data={CONF_API_KEY: "x"}, options={})
    entry.add_to_hass(hass)
    with aioresponses() as m:
        m.get(re.compile(r"^https://places\.googleapis\.com/v1/places/.*"), payload=load_fixture("places_details.json"), repeat=True)
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()
        result = await hass.config_entries.options.async_init(entry.entry_id)
        result = await hass.config_entries.options.async_configure(result["flow_id"], {"next_step_id": "favourites"})
        result = await hass.config_entries.options.async_configure(result["flow_id"], {"favourite": "p1"})
        result = await hass.config_entries.options.async_configure(
            result["flow_id"], {"name": "Roma", "cuisine": "italian", "own_link": "javascript:alert(1)", "delete": False}
        )
    assert result["type"] is FlowResultType.FORM
    assert result["errors"] == {"own_link": "invalid_link"}
    assert entry.runtime_data.store.get("p1").own_link is None


async def test_settings_step_saves_options(hass):
    entry = MockConfigEntry(domain=DOMAIN, unique_id=DOMAIN, data={CONF_API_KEY: "x"}, options={})
    entry.add_to_hass(hass)
    with aioresponses() as m:
        m.get(re.compile(r"^https://places\.googleapis\.com/v1/places/.*"), payload=load_fixture("places_details.json"), repeat=True)
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()
        result = await hass.config_entries.options.async_init(entry.entry_id)
        result = await hass.config_entries.options.async_configure(result["flow_id"], {"next_step_id": "settings"})
        result = await hass.config_entries.options.async_configure(
            result["flow_id"],
            {
                "persons": ["person.magnus"],
                "notify_services": ["notify.mobile_app_x"],
                "calendars": [],
                "travel_mode": "drive",
                "nav_app": "google",
                "radius_km": 25,
                "lookahead_days": 7,
                "event_duration_min": 90,
                "leave_buffer_min": 10,
                "refresh_time": "04:00:00",
                "budget_enterprise": 800,
                "budget_routes": 2000,
            },
        )
        await hass.async_block_till_done()
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert entry.options["budget_limits"]["details"] == 800
    assert entry.options["budget_limits"]["search"] == 800
    assert entry.options["budget_limits"]["matrix"] == 2000
    assert entry.options["radius_km"] == 25


def test_default_limits_follow_google_free_caps():
    from custom_components.dine_out_planner.const import CONF_BUDGET
    from custom_components.dine_out_planner.options import get_options

    b = get_options({})[CONF_BUDGET]
    assert b["matrix"] == 4500 and b["routes"] == 4500  # Pro SKUs: 5,000 free per month
    assert b["details"] == 900 and b["search"] == 900  # Enterprise SKUs: 1,000 free per month


async def test_migration_raises_old_routing_default_only(hass):
    from pytest_homeassistant_custom_component.common import MockConfigEntry

    from custom_components.dine_out_planner import async_migrate_entry
    from custom_components.dine_out_planner.const import CONF_API_KEY, CONF_BUDGET

    old = {"matrix": 900, "routes": 900, "details": 900, "search": 900, "photo": 900, "details_atmosphere": 900}
    entry = MockConfigEntry(domain=DOMAIN, data={CONF_API_KEY: "k"}, options={CONF_BUDGET: old}, version=1, minor_version=1)
    entry.add_to_hass(hass)
    assert await async_migrate_entry(hass, entry)
    assert entry.minor_version == 2
    assert entry.options[CONF_BUDGET]["matrix"] == 4500
    assert entry.options[CONF_BUDGET]["details"] == 900

    custom = MockConfigEntry(domain=DOMAIN, data={CONF_API_KEY: "k"}, options={CONF_BUDGET: {**old, "matrix": 2000, "routes": 2000}}, version=1, minor_version=1)
    custom.add_to_hass(hass)
    assert await async_migrate_entry(hass, custom)
    assert custom.options[CONF_BUDGET]["matrix"] == 2000


def test_keep_data_is_off_by_default():
    from custom_components.dine_out_planner.options import get_options

    assert get_options({})["keep_data"] is False


async def test_settings_form_offers_keep_data_switch(hass):
    entry = MockConfigEntry(domain=DOMAIN, unique_id=DOMAIN, data={CONF_API_KEY: "x"}, options={})
    entry.add_to_hass(hass)
    with aioresponses() as m:
        m.get(re.compile(r"^https://places\.googleapis\.com/v1/places/.*"), payload=load_fixture("places_details.json"), repeat=True)
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()
        result = await hass.config_entries.options.async_init(entry.entry_id)
        result = await hass.config_entries.options.async_configure(result["flow_id"], {"next_step_id": "settings"})
        assert "keep_data" in [str(k) for k in result["data_schema"].schema]
        result = await hass.config_entries.options.async_configure(
            result["flow_id"],
            {
                "persons": ["person.magnus"], "notify_services": [], "calendars": [], "travel_mode": "drive", "nav_app": "google",
                "radius_km": 30, "lookahead_days": 7, "event_duration_min": 90, "leave_buffer_min": 10,
                "refresh_time": "04:00:00", "budget_enterprise": 900, "budget_routes": 4500, "keep_data": True,
            },
        )
        await hass.async_block_till_done()
    assert entry.options["keep_data"] is True
