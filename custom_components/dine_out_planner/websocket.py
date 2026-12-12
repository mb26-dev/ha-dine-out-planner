"""Websocket API for the Dine Out Planner card."""
from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError

from . import api
from .budget import BudgetExceeded
from .cuisine import CUISINES
from .google_client import GoogleApiError


def async_register(hass: HomeAssistant) -> None:
    for handler in (ws_state, ws_subscribe, ws_search, ws_fav_add, ws_fav_remove, ws_fav_update, ws_fav_reorder, ws_refresh_routes, ws_photo):
        websocket_api.async_register_command(hass, handler)


def _rt(hass, connection, msg):
    try:
        return api.get_runtime(hass)
    except HomeAssistantError as err:
        connection.send_error(msg["id"], "not_loaded", str(err))
        return None


async def _guard(connection, msg, coro):
    try:
        return await coro
    except BudgetExceeded as err:
        connection.send_error(msg["id"], "budget", f"Monthly API budget reached ({err.sku})")
    except GoogleApiError as err:
        connection.send_error(msg["id"], "google_error", str(err))
    return None


@websocket_api.websocket_command({vol.Required("type"): "dine_out_planner/state"})
@callback
def ws_state(hass, connection, msg) -> None:
    rt = _rt(hass, connection, msg)
    if rt:
        rt.coordinator.note_card_active()
        connection.send_result(msg["id"], api.build_state(rt))


@websocket_api.websocket_command({vol.Required("type"): "dine_out_planner/subscribe"})
@callback
def ws_subscribe(hass, connection, msg) -> None:
    rt = _rt(hass, connection, msg)
    if not rt:
        return

    @callback
    def _push() -> None:
        connection.send_message(websocket_api.event_message(msg["id"], api.build_state(rt)))

    unsub_c = rt.coordinator.async_add_listener(_push)
    unsub_p = rt.planner.add_listener(_push)

    @callback
    def _unsub() -> None:
        unsub_c()
        unsub_p()

    connection.subscriptions[msg["id"]] = _unsub
    rt.coordinator.note_card_active()
    connection.send_result(msg["id"])
    _push()


@websocket_api.websocket_command(
    {
        vol.Required("type"): "dine_out_planner/search",
        vol.Required("query"): vol.All(str, vol.Length(min=1, max=120)),
        vol.Optional("open_now", default=False): bool,
        vol.Optional("radius_km"): vol.All(vol.Coerce(float), vol.Range(min=0.5, max=50)),
    }
)
@websocket_api.async_response
async def ws_search(hass, connection, msg) -> None:
    rt = _rt(hass, connection, msg)
    if rt:
        res = await _guard(connection, msg, api.search(rt, msg["query"], msg["open_now"], msg.get("radius_km")))
        if res is not None:
            connection.send_result(msg["id"], res)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "dine_out_planner/favourite/add",
        vol.Required("place_id"): str,
        vol.Optional("name"): str,
        vol.Optional("cuisine"): str,
    }
)
@websocket_api.async_response
async def ws_fav_add(hass, connection, msg) -> None:
    rt = _rt(hass, connection, msg)
    if rt:
        res = await _guard(connection, msg, api.add_favourite(rt, msg["place_id"], msg.get("name"), msg.get("cuisine")))
        if res is not None:
            await rt.store.async_save()
            connection.send_result(msg["id"], res)


@websocket_api.websocket_command({vol.Required("type"): "dine_out_planner/favourite/remove", vol.Required("place_id"): str})
@websocket_api.async_response
async def ws_fav_remove(hass, connection, msg) -> None:
    rt = _rt(hass, connection, msg)
    if rt:
        removed = await rt.store.remove(msg["place_id"])
        await rt.store.async_save()
        connection.send_result(msg["id"], {"removed": removed})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "dine_out_planner/favourite/update",
        vol.Required("place_id"): str,
        vol.Optional("name"): vol.All(str, vol.Length(min=1, max=80)),
        vol.Optional("cuisine"): vol.In(list(CUISINES)),
        vol.Optional("own_link"): vol.Any(None, vol.All(str, vol.Match(r"^(https?://|tel:|line://)"))),
        vol.Optional("note"): vol.Any(None, vol.All(str, vol.Length(max=300))),
    }
)
@websocket_api.async_response
async def ws_fav_update(hass, connection, msg) -> None:
    rt = _rt(hass, connection, msg)
    if rt:
        changes: dict[str, Any] = {k: msg[k] for k in ("name", "cuisine", "own_link", "note") if k in msg}
        fav = await rt.store.update(msg["place_id"], **changes)
        await rt.store.async_save()
        connection.send_result(msg["id"], {"updated": fav is not None})


@websocket_api.websocket_command({vol.Required("type"): "dine_out_planner/favourite/reorder", vol.Required("place_ids"): [str]})
@websocket_api.async_response
async def ws_fav_reorder(hass, connection, msg) -> None:
    rt = _rt(hass, connection, msg)
    if rt:
        await rt.store.reorder(msg["place_ids"])
        await rt.store.async_save()
        connection.send_result(msg["id"])


@websocket_api.websocket_command({vol.Required("type"): "dine_out_planner/refresh_routes", vol.Optional("force", default=False): bool})
@websocket_api.async_response
async def ws_refresh_routes(hass, connection, msg) -> None:
    rt = _rt(hass, connection, msg)
    if rt:
        rt.coordinator.note_card_active()
        done = await rt.coordinator.refresh_routes(force=msg["force"])
        connection.send_result(msg["id"], {"refreshed": done})


@websocket_api.websocket_command({vol.Required("type"): "dine_out_planner/photo", vol.Required("place_id"): str})
@websocket_api.async_response
async def ws_photo(hass, connection, msg) -> None:
    rt = _rt(hass, connection, msg)
    if not rt:
        return
    try:
        url = await api.photo(rt, msg["place_id"])
    except BudgetExceeded as err:
        connection.send_error(msg["id"], "budget", f"Monthly API budget reached ({err.sku})")
        return
    except GoogleApiError as err:
        connection.send_error(msg["id"], "google_error", str(err))
        return
    connection.send_result(msg["id"], {"url": url})
