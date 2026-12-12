"""Calendar scan, leave-by planning and reminders for the dining group."""
from __future__ import annotations

import logging
from collections.abc import Callable
from dataclasses import dataclass, field
from datetime import datetime, timedelta

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.helpers.event import async_track_point_in_time, async_track_time_interval
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .messages import msg, when
from .budget import BudgetExceeded, Priority
from .calendar_match import Event, alternatives_for, check_window, match_event
from .const import (
    CALENDAR_SCAN_MIN,
    CONF_CALENDARS,
    CONF_EVENT_DURATION,
    CONF_LEAVE_BUFFER,
    CONF_LOOKAHEAD,
    CONF_NOTIFY,
    CONF_TRAVEL_MODE,
    DOMAIN,
    EVENT_ROUTE_OFFSETS_MIN,
    LEAVE_NOTIFY_BEFORE_MIN,
    TRAFFIC_UPDATE_SHIFT_MIN,
)
from .google_client import GoogleApiError, RouteInfo
from .links import nav_google

_LOGGER = logging.getLogger(__name__)
PROBLEM_STATES = ("closed", "closes_early")


def compute_leave_by(start: datetime, duration_s: int, buffer_min: int) -> datetime:
    return start - timedelta(seconds=duration_s) - timedelta(minutes=buffer_min)


@dataclass
class Planned:
    uid: str
    summary: str
    start: datetime
    end: datetime
    place_id: str
    name: str
    status: str
    closes_at: datetime | None
    alternatives: list[str]
    leave_by: datetime | None = None
    route: RouteInfo | None = None
    leave_sent: bool = False
    base_leave_by: datetime | None = None
    update_sent: bool = False
    problem_sent: bool = False
    unsubs: list = field(default_factory=list)

    def as_dict(self, names: Callable[[str], str]) -> dict:
        return {
            "uid": self.uid,
            "summary": self.summary,
            "start": self.start.isoformat(),
            "end": self.end.isoformat(),
            "place_id": self.place_id,
            "name": self.name,
            "status": self.status,
            "closes_at": self.closes_at.isoformat() if self.closes_at else None,
            "alternatives": [{"place_id": p, "name": names(p)} for p in self.alternatives],
            "leave_by": self.leave_by.isoformat() if self.leave_by else None,
            "route": self.route.as_dict() if self.route else None,
            "nav": nav_google(self.place_id, self.name),
        }


def _parse(value) -> datetime | None:
    if isinstance(value, datetime):
        return value
    if isinstance(value, str) and "T" in value:
        return dt_util.parse_datetime(value)
    return None


class Planner:
    """Scans calendars, computes leave-by times and sends reminders."""

    def __init__(self, hass: HomeAssistant, coordinator, options: dict) -> None:
        self.hass = hass
        self.coordinator = coordinator
        self.options = options
        self.planned: dict[str, Planned] = {}
        self._listeners: list[Callable[[], None]] = []
        self._unsubs: list[CALLBACK_TYPE] = []
        self._uid_store: Store = Store(hass, 1, f"{DOMAIN}.event_places")
        self._uid_cache: dict[str, str] = {}
        self._extra_details: dict[str, dict] = {}

    # ---- lifecycle -------------------------------------------------
    async def async_start(self) -> None:
        self._uid_cache = await self._uid_store.async_load() or {}
        self._unsubs.append(async_track_time_interval(self.hass, self._scan_job, timedelta(minutes=CALENDAR_SCAN_MIN)))
        self.hass.async_create_task(self.scan())

    @callback
    def async_shutdown(self) -> None:
        while self._unsubs:
            self._unsubs.pop()()
        for p in self.planned.values():
            self._cancel(p)

    def add_listener(self, cb: Callable[[], None]) -> Callable[[], None]:
        self._listeners.append(cb)
        return lambda: self._listeners.remove(cb)

    def _changed(self) -> None:
        for cb in list(self._listeners):
            cb()

    async def _scan_job(self, _now) -> None:
        await self.scan()

    # ---- hooks (overridable in tests) -------------------------------
    @property
    def _origin(self):
        return self.coordinator._origin()

    async def _details_for(self, place_id: str) -> dict | None:
        det = self.coordinator_details().get(place_id) or self._extra_details.get(place_id)
        if det is None and getattr(self.coordinator, "runtime", None) is not None:
            try:
                det = await self.coordinator.runtime.client.details(place_id, Priority.CRITICAL)
                self._extra_details[place_id] = det
            except (GoogleApiError, BudgetExceeded) as err:
                _LOGGER.warning("Details for event place failed: %s", err)
        return det

    async def _match(self, event: Event) -> str | None:
        rt = self.coordinator.runtime
        before = len(self._uid_cache)
        m = await match_event(event, rt.store.favourites, rt.client, self._uid_cache, self._origin)
        if len(self._uid_cache) != before:
            self._uid_store.async_delay_save(lambda: self._uid_cache, 5)
        return m.place_id if m else None

    def _check(self, place_id: str, start: datetime, end: datetime):
        det = self.coordinator.data.details.get(place_id) or self._extra_details.get(place_id)
        r = check_window(det, start, end)
        return r.status, r.closes_at

    def _alternatives(self, place_id: str, start: datetime, end: datetime) -> list[str]:
        rt = self.coordinator.runtime
        fav = rt.store.get(place_id)
        cuisine = fav.cuisine if fav else None
        if cuisine is None:
            from .cuisine import from_place_types

            det = self._extra_details.get(place_id) or {}
            cuisine = from_place_types(det.get("types") or [])
        return alternatives_for(place_id, cuisine, start, end, rt.store.favourites, self.coordinator.data.details, self._origin)

    def _name(self, place_id: str) -> str:
        fav = self.coordinator.runtime.store.get(place_id)
        if fav:
            return fav.name
        det = self._extra_details.get(place_id) or {}
        return (det.get("displayName") or {}).get("text") or "Restaurant"

    # ---- scanning --------------------------------------------------
    async def _events(self) -> list[Event]:
        calendars = self.options.get(CONF_CALENDARS) or []
        if not calendars:
            return []
        now = dt_util.now()
        try:
            resp = await self.hass.services.async_call(
                "calendar",
                "get_events",
                {"entity_id": calendars, "start_date_time": now.isoformat(), "end_date_time": (now + timedelta(days=int(self.options[CONF_LOOKAHEAD]))).isoformat()},
                blocking=True,
                return_response=True,
            )
        except Exception as err:  # noqa: BLE001 - a broken calendar must not stop the planner
            _LOGGER.warning("Calendar read failed: %s", err)
            return []
        out = []
        for cal, payload in (resp or {}).items():
            for e in payload.get("events", []):
                start = _parse(e.get("start"))
                if start is None:
                    continue
                out.append(
                    Event(f"{cal}|{e.get('summary', '')}|{start.isoformat()}|{e.get('location') or ''}", e.get("summary", ""), start, _parse(e.get("end")), e.get("location") or "", e.get("description") or "")
                )
        return out

    async def scan(self) -> None:
        now = dt_util.now()
        seen: set[str] = set()
        for event in await self._events():
            if event.start <= now:
                continue
            try:
                place_id = await self._match(event)
            except (GoogleApiError, BudgetExceeded) as err:
                _LOGGER.warning("Could not match event %s: %s", event.summary, err)
                if event.uid in self.planned:
                    seen.add(event.uid)
                continue
            if not place_id:
                continue
            seen.add(event.uid)
            end = event.end if isinstance(event.end, datetime) and event.end > event.start else event.start + timedelta(minutes=int(self.options[CONF_EVENT_DURATION]))
            if place_id not in self.coordinator_details():
                await self._details_for(place_id)  # handles its own API errors
            status, closes = self._check(place_id, event.start, end)
            alts = self._alternatives(place_id, event.start, end) if status in PROBLEM_STATES else []
            p = self.planned.get(event.uid)
            if p is None or p.place_id != place_id or p.start != event.start:
                if p:
                    self._cancel(p)
                p = Planned(event.uid, event.summary, event.start, end, place_id, self._name(place_id), status, closes, alts)
                self.planned[event.uid] = p
                self._schedule_routes(p)
            else:
                p.status, p.closes_at, p.alternatives, p.end = status, closes, alts, end
            if status in PROBLEM_STATES and not p.problem_sent:
                p.problem_sent = True
                self.hass.bus.async_fire(f"{DOMAIN}_event_problem", {"uid": p.uid, "place_id": place_id, "name": p.name, "status": status, "start": p.start.isoformat()})
                await self.notify(*self._problem_text(p), nav_google(place_id, p.name))
        for uid in [u for u in self.planned if u not in seen]:
            self._cancel(self.planned.pop(uid))
        self._changed()

    def coordinator_details(self) -> dict:
        data = getattr(self.coordinator, "data", None)
        return data.details if data is not None else {}

    def _problem_text(self, p: Planned) -> tuple[str, str]:
        at = when(self.hass, dt_util.as_local(p.start))
        if p.status == "closed":
            text = msg(self.hass, "problem_closed", name=p.name, when=at)
        else:
            text = msg(self.hass, "problem_closes", name=p.name, t=dt_util.as_local(p.closes_at).strftime("%H:%M"), when=at)
        if p.alternatives:
            text += msg(self.hass, "open_instead", names=", ".join(self._name(a) for a in p.alternatives))
        return msg(self.hass, "problem_title"), text

    def next_event(self) -> Planned | None:
        upcoming = [p for p in self.planned.values() if p.start > dt_util.now()]
        return min(upcoming, key=lambda p: p.start) if upcoming else None

    # ---- routes & reminders ----------------------------------------
    def _cancel(self, p: Planned) -> None:
        while p.unsubs:
            p.unsubs.pop()()

    def _schedule_routes(self, p: Planned) -> None:
        now = dt_util.now()
        due_now = False
        for offset in EVENT_ROUTE_OFFSETS_MIN:
            when = p.start - timedelta(minutes=offset)
            if when > now:
                p.unsubs.append(async_track_point_in_time(self.hass, self._route_cb(p.uid), when))
            else:
                due_now = True
        if due_now:
            self.hass.async_create_task(self._route_job(p.uid))

    def _route_cb(self, uid: str):
        async def _cb(_now) -> None:
            await self._route_job(uid)

        return _cb

    async def _route_job(self, uid: str) -> None:
        p = self.planned.get(uid)
        if p is None or p.start <= dt_util.now():
            return
        origin = self._origin
        try:
            info = await self.coordinator.runtime.client.route((origin.lat, origin.lng), p.place_id, self.options[CONF_TRAVEL_MODE], p.start, Priority.CRITICAL)
        except (GoogleApiError, BudgetExceeded) as err:
            _LOGGER.warning("Event route failed: %s", err)
            return
        await self.apply_route(uid, info)

    async def apply_route(self, uid: str, info: RouteInfo) -> None:
        p = self.planned.get(uid)
        if p is None:
            return
        new = compute_leave_by(p.start, info.duration_s, int(self.options[CONF_LEAVE_BUFFER]))
        p.route = info
        if p.leave_sent:
            if p.base_leave_by is None:
                p.base_leave_by = p.leave_by or new
            if not p.update_sent and p.base_leave_by - new > timedelta(minutes=TRAFFIC_UPDATE_SHIFT_MIN):
                p.update_sent = True
                await self.notify(
                    msg(self.hass, "traffic_title", name=p.name),
                    msg(self.hass, "traffic_body", m=round(info.duration_s / 60), d=round(info.delay_s / 60), t=dt_util.as_local(new).strftime("%H:%M")),
                    nav_google(p.place_id, p.name),
                )
            p.leave_by = new
        else:
            p.leave_by = new
            self._schedule_leave(p)
        self._changed()

    def _schedule_leave(self, p: Planned) -> None:
        for u in [u for u in p.unsubs if getattr(u, "_dop_leave", False)]:
            p.unsubs.remove(u)
            u()
        when = p.leave_by - timedelta(minutes=LEAVE_NOTIFY_BEFORE_MIN)
        if when <= dt_util.now():
            self.hass.async_create_task(self._send_leave(p.uid))
            return

        async def _cb(_now) -> None:
            await self._send_leave(p.uid)

        unsub = async_track_point_in_time(self.hass, _cb, when)
        wrapper = lambda: unsub()  # noqa: E731
        wrapper._dop_leave = True  # type: ignore[attr-defined]
        p.unsubs.append(wrapper)

    async def _send_leave(self, uid: str) -> None:
        p = self.planned.get(uid)
        if p is None or p.leave_sent:
            return
        p.leave_sent = True
        p.base_leave_by = p.leave_by
        mins = round(p.route.duration_s / 60) if p.route else None
        delay = round(p.route.delay_s / 60) if p.route else 0
        leave = dt_util.as_local(p.leave_by).strftime("%H:%M") if p.leave_by else msg(self.hass, "now")
        drive = "" if mins is None else msg(self.hass, "drive_delay", m=mins, d=delay) if delay else msg(self.hass, "drive", m=mins)
        self.hass.bus.async_fire(f"{DOMAIN}_leave_now", {"uid": p.uid, "place_id": p.place_id, "name": p.name, "leave_by": p.leave_by.isoformat() if p.leave_by else None})
        await self.notify(msg(self.hass, "leave_title", n=LEAVE_NOTIFY_BEFORE_MIN, name=p.name), drive + msg(self.hass, "leave_by", t=leave), nav_google(p.place_id, p.name))
        self._changed()

    async def notify(self, title: str, message: str, uri: str) -> None:
        for svc in self.options.get(CONF_NOTIFY) or []:
            domain, _, name = svc.partition(".") if "." in svc else ("notify", "", svc)
            try:
                await self.hass.services.async_call(
                    domain,
                    name,
                    {"title": title, "message": message, "data": {"actions": [{"action": "URI", "title": msg(self.hass, "navigate"), "uri": uri}], "clickAction": uri, "url": uri}},
                    blocking=True,
                )
            except Exception as err:  # noqa: BLE001 - one broken phone must not stop the others
                _LOGGER.warning("Notify %s failed: %s", svc, err)

    # ---- entities --------------------------------------------------
    def create_entities(self) -> list[SensorEntity]:
        return [NextDineOutSensor(self), LeaveBySensor(self)]


class _PlannerSensor(SensorEntity):
    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, planner: Planner, key: str) -> None:
        self.planner = planner
        self._attr_unique_id = f"{DOMAIN}_{key}"
        self._attr_translation_key = key
        self.entity_id = f"sensor.{DOMAIN}_{key}"

    async def async_added_to_hass(self) -> None:
        self.async_on_remove(self.planner.add_listener(self.async_write_ha_state))


class NextDineOutSensor(_PlannerSensor):
    _attr_icon = "mdi:silverware-fork-knife"

    def __init__(self, planner: Planner) -> None:
        super().__init__(planner, "next_dine_out")

    @property
    def native_value(self) -> str:
        p = self.planner.next_event()
        return p.status if p else "none"

    @property
    def extra_state_attributes(self) -> dict:
        p = self.planner.next_event()
        return p.as_dict(self.planner._name) if p else {}


class LeaveBySensor(_PlannerSensor):
    _attr_device_class = SensorDeviceClass.TIMESTAMP

    def __init__(self, planner: Planner) -> None:
        super().__init__(planner, "leave_by")

    @property
    def native_value(self) -> datetime | None:
        p = self.planner.next_event()
        return p.leave_by if p else None
