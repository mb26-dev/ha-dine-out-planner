"""Dine Out Planner integration."""
from __future__ import annotations

from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .budget import BudgetGuard
from .const import CONF_API_KEY, CONF_BUDGET
from .favourites import FavouriteStore
from .google_client import GoogleClient
from .options import get_options
from .runtime import DineOutConfigEntry, DineOutRuntime


async def async_setup_entry(hass: HomeAssistant, entry: DineOutConfigEntry) -> bool:
    """Set up Dine Out Planner from a config entry."""
    opts = get_options(entry.options)
    budget = BudgetGuard(hass, opts[CONF_BUDGET])
    await budget.load()
    store = FavouriteStore(hass)
    await store.load()
    client = GoogleClient(async_get_clientsession(hass), entry.data[CONF_API_KEY], budget, hass.config.language or "en")
    entry.runtime_data = DineOutRuntime(budget, store, client)
    entry.async_on_unload(entry.add_update_listener(_async_update_listener))
    return True


async def _async_update_listener(hass: HomeAssistant, entry: DineOutConfigEntry) -> None:
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: DineOutConfigEntry) -> bool:
    """Unload a config entry."""
    await entry.runtime_data.budget.async_save()
    await entry.runtime_data.store.async_save()
    return True
