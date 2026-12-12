"""Data coordinator: details once a day, hours every minute, routes on demand."""
from __future__ import annotations

import asyncio
import logging
from dataclasses import dataclass, field
from datetime import datetime, timedelta

from homeassistant.components import persistent_notification
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.event import async_track_time_change, async_track_time_interval
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator
from homeassistant.util import dt as dt_util

from .cache import DataCache
from .budget import BudgetExceeded, Priority, SkuClass
from .const import (
    CARD_ACTIVE_WINDOW_MIN,
    CONF_PERSONS,
    CONF_RADIUS,
    CONF_KEEP_DATA,
    CONF_REFRESH_TIME,
    CONF_TRAVEL_MODE,
    DEFAULT_GPS_STALE_MIN,
    DEFAULT_MOVE_THRESHOLD_KM,
    DEFAULT_SOON_MIN,
    DOMAIN,
    ROUTE_MOVE_MIN,
    ROUTE_OPENS_WITHIN_MIN,
    ROUTE_THROTTLE_MIN,
)
from .favourites import Favourite
from .google_client import GoogleApiError, GoogleAuthError, RouteInfo
from .hours import HoursSnapshot, Status, evaluate
from .origin import Origin, distance_km, moved_km, resolve_origin

_LOGGER = logging.getLogger(__name__)
STALE_AFTER = timedelta(hours=24)
CLOSED_STATES = (Status.PERMANENTLY_CLOSED, Status.TEMPORARILY_CLOSED)


@dataclass
class DineOutData:
    favourites: list[Favourite]
    details: dict[str, dict] = field(default_factory=dict)
    fetched_at: dict[str, datetime] = field(default_factory=dict)
    routes: dict[str, RouteInfo] = field(default_factory=dict)
    origin: Origin | None = None
    hours: dict[str, HoursSnapshot] = field(default_factory=dict)


class DineOutCoordinator(DataUpdateCoordinator[DineOutData]):
    """Holds Google content in memory only."""

    def __init__(self, hass: HomeAssistant, entry, runtime, options: dict) -> None:
        super().__init__(hass, _LOGGER, config_entry=entry, name=DOMAIN, update_interval=None)
        self.runtime = runtime
        self.options = options
        self.data = DineOutData(runtime.store.favourites)
        self._routes_at: datetime | None = None
        self._routes_origin: Origin | None = None
        self._card_active_at: datetime | None = None
        self._last_success: datetime = dt_util.utcnow()
        self._closed_notified: set[str] = set()
        self._unsubs: list[CALLBACK_TYPE] = []
        self._lock = asyncio.Lock()
        self._cache = DataCache(hass)

    # ---- lifecycle -------------------------------------------------
    @property
    def keep_data(self) -> bool:
        return bool(self.options.get(CONF_KEEP_DATA))

    def _last_daily_refresh(self) -> datetime:
        hh, mm = (int(x) for x in str(self.options[CONF_REFRESH_TIME]).split(":")[:2])
        now = dt_util.now()
        at = now.replace(hour=hh, minute=mm, second=0, microsecond=0)
        return at if at <= now else at - timedelta(days=1)

    @callback
    def save_cache(self) -> None:
        """Write the local copy (only when the user turned it on)."""
        if self.keep_data:
            self._cache.schedule_save(self.data.details, self.data.fetched_at, self.runtime.extra.setdefault("photos", {}))

    async def async_flush_cache(self) -> None:
        if self.keep_data:
            await self._cache.async_flush()

    async def async_start(self) -> None:
        if self.keep_data:
            details, fetched, photos = await self._cache.load()
            since = self._last_daily_refresh()
            for fav in self.runtime.store.favourites:
                when = fetched.get(fav.place_id)
                if fav.place_id in details and when is not None and when >= since:
                    self.data.details[fav.place_id] = details[fav.place_id]
                    self.data.fetched_at[fav.place_id] = when
            self.runtime.extra.setdefault("photos", {}).update(photos)
        else:
            await self._cache.async_remove()
        stale = [f.place_id for f in self.runtime.store.favourites if f.place_id not in self.data.details]
        if stale or not self.runtime.store.favourites:
            await self.refresh_details(only=stale)
        else:
            self._recompute()
        hh, mm = (int(x) for x in str(self.options[CONF_REFRESH_TIME]).split(":")[:2])
        self._unsubs.append(async_track_time_change(self.hass, self._daily, hour=hh, minute=mm, second=0))
        self._unsubs.append(async_track_time_interval(self.hass, self._on_minute, timedelta(minutes=1)))
        self.runtime.store.add_listener(self._favourites_changed)

    @callback
    def async_shutdown_listeners(self) -> None:
        while self._unsubs:
            self._unsubs.pop()()

    async def _daily(self, _now) -> None:
        await self.refresh_details()

    @callback
    def _favourites_changed(self) -> None:
        ids = {f.place_id for f in self.runtime.store.favourites}
        for pid in list(self.data.details):
            if pid not in ids:
                self.data.details.pop(pid, None)
                self.data.hours.pop(pid, None)
                self.data.routes.pop(pid, None)
        missing = [pid for pid in ids if pid not in self.data.details]
        if missing:
            self.hass.async_create_task(self.refresh_details(only=missing))
        else:
            self._recompute()

    # ---- details ---------------------------------------------------
    async def refresh_details(self, priority: Priority = Priority.CRITICAL, only: list[str] | None = None) -> None:
        async with self._lock:
            ok = False
            auth_failed = False
            for fav in list(self.runtime.store.favourites):
                if only is not None and fav.place_id not in only:
                    continue
                try:
                    self.data.details[fav.place_id] = await self.runtime.client.details(fav.place_id, priority)
                    self.data.fetched_at[fav.place_id] = dt_util.utcnow()
                    ok = True
                except GoogleAuthError:
                    auth_failed = True
                    break
                except (GoogleApiError, BudgetExceeded) as err:
                    _LOGGER.warning("Details for %s failed: %s", fav.name, err)
            reg = ir.async_get(self.hass)
            if auth_failed:
                ir.async_create_issue(
                    self.hass, DOMAIN, "invalid_api_key", is_fixable=False, severity=ir.IssueSeverity.ERROR, translation_key="invalid_api_key"
                )
            elif ok and reg.async_get_issue(DOMAIN, "invalid_api_key"):
                ir.async_delete_issue(self.hass, DOMAIN, "invalid_api_key")
            if ok or not self.runtime.store.favourites:
                self._last_success = dt_util.utcnow()
            self.last_update_success = dt_util.utcnow() - self._last_success <= STALE_AFTER
            self._recompute()
            self.save_cache()

    # ---- minute tick -----------------------------------------------
    def _origin(self) -> Origin:
        return resolve_origin(self.hass, self.options[CONF_PERSONS], DEFAULT_GPS_STALE_MIN)

    @callback
    def _recompute(self) -> None:
        now = dt_util.now()
        self.data.favourites = self.runtime.store.favourites
        self.data.origin = self._origin()
        for fav in self.data.favourites:
            det = self.data.details.get(fav.place_id)
            if det is None:
                continue
            snap = evaluate(det, now, DEFAULT_SOON_MIN)
            self.data.hours[fav.place_id] = snap
            if snap.status in CLOSED_STATES and fav.place_id not in self._closed_notified:
                self._closed_notified.add(fav.place_id)
                self.hass.bus.async_fire(
                    f"{DOMAIN}_favourite_closed_permanently",
                    {"place_id": fav.place_id, "name": fav.name, "status": str(snap.status)},
                )
                persistent_notification.async_create(
                    self.hass,
                    f"{fav.name} is marked as {str(snap.status).replace('_', ' ')} on Google.",
                    title="Dine Out Planner",
                    notification_id=f"{DOMAIN}_{fav.place_id}_closed",
                )
        self.async_update_listeners()

    @callback
    def _on_minute(self, _now) -> None:
        self.tick()

    @callback
    def tick(self) -> None:
        self._recompute()
        origin = self.data.origin
        if (
            self.card_active
            and origin is not None
            and self._routes_origin is not None
            and moved_km(origin, self._routes_origin) > DEFAULT_MOVE_THRESHOLD_KM
            and (self._routes_at is None or dt_util.utcnow() - self._routes_at >= timedelta(minutes=ROUTE_MOVE_MIN))
        ):
            self.hass.async_create_task(self.refresh_routes(force=True))

    # ---- routes ----------------------------------------------------
    @callback
    def note_card_active(self) -> None:
        self._card_active_at = dt_util.utcnow()

    @property
    def card_active(self) -> bool:
        return self._card_active_at is not None and dt_util.utcnow() - self._card_active_at < timedelta(minutes=CARD_ACTIVE_WINDOW_MIN)

    def nearby_ids(self, origin: Origin | None = None) -> list[str]:
        origin = origin or self.data.origin or self._origin()
        radius = float(self.options[CONF_RADIUS])
        out = []
        for fav in self.runtime.store.favourites:
            loc = (self.data.details.get(fav.place_id) or {}).get("location")
            if loc and distance_km(origin.lat, origin.lng, loc["latitude"], loc["longitude"]) <= radius:
                out.append(fav.place_id)
        return out

    def distance_to(self, place_id: str) -> float | None:
        loc = (self.data.details.get(place_id) or {}).get("location")
        origin = self.data.origin
        if not loc or origin is None:
            return None
        return distance_km(origin.lat, origin.lng, loc["latitude"], loc["longitude"])

    def _worth_traffic(self, place_id: str) -> bool:
        """Live traffic only matters for places that are open or open within the next hour."""
        snap = self.data.hours.get(place_id)
        if snap is None or snap.is_open is None:
            return True
        if snap.is_open:
            return True
        return snap.opens_at is not None and snap.opens_at - dt_util.now() <= timedelta(minutes=ROUTE_OPENS_WITHIN_MIN)

    async def refresh_routes(self, force: bool = False, priority: Priority = Priority.NORMAL) -> bool:
        now = dt_util.utcnow()
        if not force and self._routes_at and now - self._routes_at < timedelta(minutes=ROUTE_THROTTLE_MIN):
            return False
        origin = self._origin()
        ids = [pid for pid in self.nearby_ids(origin) if self._worth_traffic(pid)]
        if not ids:
            return False
        if priority == Priority.NORMAL and not self.runtime.budget.paced_allow(SkuClass.MATRIX, len(ids)):
            # Today's share of the monthly limit is used; keep the last travel times.
            return False
        try:
            routes = await self.runtime.client.route_matrix((origin.lat, origin.lng), ids, self.options[CONF_TRAVEL_MODE], priority)
        except (GoogleApiError, BudgetExceeded) as err:
            _LOGGER.warning("Route refresh failed: %s", err)
            # remember the attempt so a failing API is not hit every minute
            self._routes_at = now
            self._routes_origin = origin
            return False
        self._routes_at = now
        self._routes_origin = origin
        self.data.routes.update(routes)
        self.async_update_listeners()
        return True
