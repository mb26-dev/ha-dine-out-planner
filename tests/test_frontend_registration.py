"""Tests that the card is served and registered once."""
from __future__ import annotations

from aioresponses import aioresponses
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.dine_out_planner.const import CONF_API_KEY, DOMAIN
from custom_components.dine_out_planner.frontend_reg import CARD_URL


async def test_card_resource_registered_once(hass, hass_client):
    entry = MockConfigEntry(domain=DOMAIN, unique_id=DOMAIN, data={CONF_API_KEY: "k"}, options={})
    entry.add_to_hass(hass)
    with aioresponses(passthrough=["http://127.0.0.1"]):
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()
        assert await hass.config_entries.async_reload(entry.entry_id)
        await hass.async_block_till_done()
        client = await hass_client()
        resp = await client.get(CARD_URL)
        assert resp.status == 200
        body = await resp.text()
    assert "dine-out-planner-card" in body
    assert hass.data[f"{DOMAIN}_frontend"] == 1


async def test_brand_icons_are_served(hass, hass_client):
    entry = MockConfigEntry(domain=DOMAIN, unique_id=DOMAIN, data={CONF_API_KEY: "k"}, options={})
    entry.add_to_hass(hass)
    with aioresponses(passthrough=["http://127.0.0.1"]):
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()
        client = await hass_client()
        resp = await client.get("/dine_out_planner/icons/dinner-evening.svg")
        assert resp.status == 200
        assert "<svg" in await resp.text()
