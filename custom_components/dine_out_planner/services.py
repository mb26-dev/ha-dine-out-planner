"""Services."""
from __future__ import annotations

import voluptuous as vol

from homeassistant.core import HomeAssistant, ServiceCall, ServiceResponse, SupportsResponse
from homeassistant.exceptions import HomeAssistantError

from . import api
from .budget import BudgetExceeded
from .const import DOMAIN
from .google_client import GoogleApiError


async def _wrap(coro):
    try:
        return await coro
    except BudgetExceeded as err:
        raise HomeAssistantError(f"Monthly API budget reached ({err.sku})") from err
    except GoogleApiError as err:
        raise HomeAssistantError(f"Google request failed: {err}") from err


def async_register(hass: HomeAssistant) -> None:
    async def search(call: ServiceCall) -> ServiceResponse:
        rt = api.get_runtime(hass)
        return await _wrap(api.search(rt, call.data["query"], call.data.get("open_now", False), call.data.get("radius_km")))

    async def add(call: ServiceCall) -> None:
        rt = api.get_runtime(hass)
        await _wrap(api.add_favourite(rt, call.data["place_id"], call.data.get("name"), call.data.get("cuisine")))
        await rt.store.async_save()

    async def remove(call: ServiceCall) -> None:
        rt = api.get_runtime(hass)
        await rt.store.remove(call.data["place_id"])
        await rt.store.async_save()

    async def refresh(call: ServiceCall) -> None:
        await api.get_runtime(hass).coordinator.refresh_details()

    async def refresh_routes(call: ServiceCall) -> None:
        await api.get_runtime(hass).coordinator.refresh_routes(force=True)

    async def check_calendar(call: ServiceCall) -> None:
        await _wrap(api.get_runtime(hass).planner.scan())

    hass.services.async_register(
        DOMAIN,
        "search",
        search,
        schema=vol.Schema(
            {
                vol.Required("query"): vol.All(str, vol.Length(min=1, max=120)),
                vol.Optional("open_now", default=False): bool,
                vol.Optional("radius_km"): vol.All(vol.Coerce(float), vol.Range(min=0.5, max=50)),
            }
        ),
        supports_response=SupportsResponse.ONLY,
    )
    hass.services.async_register(
        DOMAIN,
        "add_favourite",
        add,
        schema=vol.Schema({vol.Required("place_id"): str, vol.Optional("name"): str, vol.Optional("cuisine"): str}),
    )
    hass.services.async_register(DOMAIN, "remove_favourite", remove, schema=vol.Schema({vol.Required("place_id"): str}))
    hass.services.async_register(DOMAIN, "refresh", refresh)
    hass.services.async_register(DOMAIN, "refresh_routes", refresh_routes)
    hass.services.async_register(DOMAIN, "check_calendar", check_calendar)
