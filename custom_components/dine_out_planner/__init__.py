"""Dine Out Planner integration."""
from __future__ import annotations

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from . import services, websocket

from .budget import BudgetGuard
from .const import CONF_API_KEY, CONF_BUDGET, DEFAULT_BUDGET_ENTERPRISE, DEFAULT_BUDGET_ROUTING, DOMAIN
from .coordinator import DineOutCoordinator
from .favourites import FavouriteStore
from .frontend_reg import async_register_frontend
from .google_client import GoogleClient
from .options import get_options
from .planner import Planner
from .runtime import DineOutConfigEntry, DineOutRuntime

PLATFORMS = ["sensor", "binary_sensor"]
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


async def async_setup(hass: HomeAssistant, config: dict) -> bool:
    """Register websocket commands and services once."""
    websocket.async_register(hass)
    await async_register_frontend(hass)
    services.async_register(hass)
    return True


async def async_migrate_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """1.1 -> 1.2: routing limits that still sit at the old flat default move to the Routes Pro free cap."""
    if entry.version == 1 and entry.minor_version < 2:
        options = dict(entry.options)
        budget = dict(options.get(CONF_BUDGET) or {})
        for sku in ("routes", "matrix"):
            if int(budget.get(sku, DEFAULT_BUDGET_ENTERPRISE)) == DEFAULT_BUDGET_ENTERPRISE:
                budget[sku] = DEFAULT_BUDGET_ROUTING
        if budget:
            options[CONF_BUDGET] = budget
        hass.config_entries.async_update_entry(entry, options=options, minor_version=2)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: DineOutConfigEntry) -> bool:
    """Set up Dine Out Planner from a config entry."""
    opts = get_options(entry.options)
    budget = BudgetGuard(hass, opts[CONF_BUDGET])
    await budget.load()
    store = FavouriteStore(hass)
    await store.load()
    client = GoogleClient(async_get_clientsession(hass), entry.data[CONF_API_KEY], budget, hass.config.language or "en")
    client.home = (hass.config.latitude, hass.config.longitude)
    rt = DineOutRuntime(budget, store, client)
    entry.runtime_data = rt
    rt.coordinator = DineOutCoordinator(hass, entry, rt, opts)
    await rt.coordinator.async_start()
    entry.async_on_unload(rt.coordinator.async_shutdown_listeners)
    rt.planner = Planner(hass, rt.coordinator, opts)
    entry.async_on_unload(rt.planner.async_shutdown)
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    await rt.planner.async_start()
    entry.async_on_unload(entry.add_update_listener(_async_update_listener))
    return True


async def _async_update_listener(hass: HomeAssistant, entry: DineOutConfigEntry) -> None:
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: DineOutConfigEntry) -> bool:
    """Unload a config entry."""
    if not await hass.config_entries.async_unload_platforms(entry, PLATFORMS):
        return False
    await entry.runtime_data.budget.async_save()
    await entry.runtime_data.store.async_save()
    await entry.runtime_data.coordinator.async_flush_cache()
    return True
