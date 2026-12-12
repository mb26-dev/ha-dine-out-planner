"""Config and options flow for Dine Out Planner."""
from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlow
from homeassistant.core import callback
from homeassistant.helpers import selector
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .budget import SkuClass
from .const import (
    CONF_API_KEY,
    CONF_BUDGET,
    CONF_KEEP_DATA,
    CONF_CALENDARS,
    CONF_EVENT_DURATION,
    CONF_LEAVE_BUFFER,
    CONF_LOOKAHEAD,
    CONF_NAV_APP,
    CONF_NOTIFY,
    CONF_PERSONS,
    CONF_RADIUS,
    CONF_REFRESH_TIME,
    CONF_TRAVEL_MODE,
    DOMAIN,
)
from .cuisine import CUISINES
from .favourites import valid_link
from .google_client import GoogleApiError, GoogleAuthError, validate_key
from .options import DEFAULT_OPTIONS, get_options

ENTERPRISE = [SkuClass.SEARCH, SkuClass.DETAILS, SkuClass.DETAILS_ATMOSPHERE, SkuClass.PHOTO]
ROUTING = [SkuClass.ROUTES, SkuClass.MATRIX]


class DineOutConfigFlow(ConfigFlow, domain=DOMAIN):
    """Handle the initial setup."""

    VERSION = 1
    MINOR_VERSION = 2

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        await self.async_set_unique_id(DOMAIN)
        self._abort_if_unique_id_configured()
        errors: dict[str, str] = {}
        if user_input is not None:
            try:
                await validate_key(
                    async_get_clientsession(self.hass),
                    user_input[CONF_API_KEY],
                    self.hass.config.latitude,
                    self.hass.config.longitude,
                )
            except GoogleAuthError:
                errors["base"] = "invalid_auth"
            except GoogleApiError:
                errors["base"] = "cannot_connect"
            else:
                return self.async_create_entry(
                    title="Dine Out Planner",
                    data={CONF_API_KEY: user_input[CONF_API_KEY]},
                    options=dict(DEFAULT_OPTIONS),
                )
        return self.async_show_form(
            step_id="user",
            data_schema=vol.Schema(
                {vol.Required(CONF_API_KEY): selector.TextSelector(selector.TextSelectorConfig(type=selector.TextSelectorType.PASSWORD))}
            ),
            errors=errors,
        )

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        return DineOutOptionsFlow()


class DineOutOptionsFlow(OptionsFlow):
    """Settings, favourites and link import."""

    def __init__(self) -> None:
        self._edit: str | None = None
        self._added = 0

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        return self.async_show_menu(step_id="init", menu_options=["settings", "favourites", "import_links"])

    def _notify_options(self) -> list[str]:
        services = self.hass.services.async_services().get("notify", {})
        return sorted(f"notify.{name}" for name in services)

    async def async_step_settings(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        opts = get_options(self.config_entry.options)
        if user_input is not None:
            enterprise = int(user_input.pop("budget_enterprise"))
            routing = int(user_input.pop("budget_routes"))
            budget = {str(s): enterprise for s in ENTERPRISE}
            budget.update({str(s): routing for s in ROUTING})
            user_input[CONF_BUDGET] = budget
            for key in (CONF_RADIUS, CONF_LOOKAHEAD, CONF_EVENT_DURATION, CONF_LEAVE_BUFFER):
                user_input[key] = int(user_input[key])
            return self.async_create_entry(data={**opts, **user_input})
        num = lambda lo, hi, unit: selector.NumberSelector(  # noqa: E731
            selector.NumberSelectorConfig(min=lo, max=hi, step=1, unit_of_measurement=unit, mode=selector.NumberSelectorMode.BOX)
        )
        schema = vol.Schema(
            {
                vol.Required(CONF_PERSONS, default=opts[CONF_PERSONS]): selector.EntitySelector(
                    selector.EntitySelectorConfig(domain="person", multiple=True)
                ),
                vol.Optional(CONF_NOTIFY, default=opts[CONF_NOTIFY]): selector.SelectSelector(
                    selector.SelectSelectorConfig(options=self._notify_options(), multiple=True, custom_value=True)
                ),
                vol.Optional(CONF_CALENDARS, default=opts[CONF_CALENDARS]): selector.EntitySelector(
                    selector.EntitySelectorConfig(domain="calendar", multiple=True)
                ),
                vol.Required(CONF_TRAVEL_MODE, default=str(opts[CONF_TRAVEL_MODE]).lower()): selector.SelectSelector(
                    selector.SelectSelectorConfig(options=["drive", "two_wheeler", "walk"], translation_key="travel_mode")
                ),
                vol.Required(CONF_NAV_APP, default=opts[CONF_NAV_APP]): selector.SelectSelector(
                    selector.SelectSelectorConfig(options=["google", "waze", "both"], translation_key="nav_app")
                ),
                vol.Required(CONF_RADIUS, default=opts[CONF_RADIUS]): num(1, 200, "km"),
                vol.Required(CONF_LOOKAHEAD, default=opts[CONF_LOOKAHEAD]): num(1, 30, "d"),
                vol.Required(CONF_EVENT_DURATION, default=opts[CONF_EVENT_DURATION]): num(15, 480, "min"),
                vol.Required(CONF_LEAVE_BUFFER, default=opts[CONF_LEAVE_BUFFER]): num(0, 60, "min"),
                vol.Required(CONF_REFRESH_TIME, default=opts[CONF_REFRESH_TIME]): selector.TimeSelector(),
                vol.Required("budget_enterprise", default=opts[CONF_BUDGET][str(SkuClass.DETAILS)]): num(0, 100000, "calls"),
                vol.Required("budget_routes", default=opts[CONF_BUDGET][str(SkuClass.ROUTES)]): num(0, 100000, "calls"),
                vol.Required(CONF_KEEP_DATA, default=bool(opts[CONF_KEEP_DATA])): selector.BooleanSelector(),
            }
        )
        return self.async_show_form(step_id="settings", data_schema=schema)

    async def async_step_favourites(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        store = self.config_entry.runtime_data.store
        if not store.favourites:
            return self.async_abort(reason="no_favourites")
        if user_input is not None:
            self._edit = user_input["favourite"]
            return await self.async_step_edit_favourite()
        options = [selector.SelectOptionDict(value=f.place_id, label=f.name) for f in store.favourites]
        return self.async_show_form(
            step_id="favourites",
            data_schema=vol.Schema({vol.Required("favourite"): selector.SelectSelector(selector.SelectSelectorConfig(options=options))}),
        )

    async def async_step_edit_favourite(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        store = self.config_entry.runtime_data.store
        fav = store.get(self._edit or "")
        if fav is None:
            return self.async_abort(reason="no_favourites")
        errors: dict[str, str] = {}
        if user_input is not None and "name" in user_input:
            if user_input.get("delete"):
                await store.remove(fav.place_id)
            elif not valid_link(user_input.get("own_link")):
                errors["own_link"] = "invalid_link"
            else:
                await store.update(
                    fav.place_id,
                    name=user_input["name"],
                    cuisine=user_input["cuisine"],
                    own_link=user_input.get("own_link"),
                    note=user_input.get("note"),
                )
            if not errors:
                await store.async_save()
                return self.async_create_entry(data=dict(self.config_entry.options))
        schema = vol.Schema(
            {
                vol.Required("name", default=fav.name): str,
                vol.Required("cuisine", default=fav.cuisine): selector.SelectSelector(
                    selector.SelectSelectorConfig(options=[selector.SelectOptionDict(value=k, label=d.label) for k, d in CUISINES.items()])
                ),
                vol.Optional("own_link", description={"suggested_value": fav.own_link}): str,
                vol.Optional("note", description={"suggested_value": fav.note}): str,
                vol.Optional("delete", default=False): bool,
            }
        )
        return self.async_show_form(step_id="edit_favourite", data_schema=schema, errors=errors, description_placeholders={"name": fav.name})

    async def async_step_import_links(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        if user_input is not None:
            rt = self.config_entry.runtime_data
            lines = [line.strip() for line in user_input["links"].splitlines() if line.strip()]
            try:
                added = await rt.store.import_links(lines, rt.client)
            except GoogleAuthError:
                errors["base"] = "invalid_auth"
            except Exception:  # noqa: BLE001 - surface any API problem as a form error
                errors["base"] = "cannot_connect"
            else:
                await rt.store.async_save()
                self._added = len(added)
                return self.async_create_entry(data=dict(self.config_entry.options))
        return self.async_show_form(
            step_id="import_links",
            data_schema=vol.Schema(
                {vol.Required("links"): selector.TextSelector(selector.TextSelectorConfig(multiline=True))}
            ),
            errors=errors,
        )
