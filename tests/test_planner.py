"""Tests for the leave-by planner."""
from __future__ import annotations

from datetime import datetime, timedelta, timezone

import pytest
from homeassistant.core import SupportsResponse
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import async_mock_service

from custom_components.dine_out_planner.google_client import RouteInfo
from custom_components.dine_out_planner.planner import Planned, Planner, compute_leave_by

BKK = timezone(timedelta(hours=7))


class FakeCoordinator:
    def __init__(self, hass):
        self.hass = hass
        self.runtime = None
        self.data = None


def route(minutes):
    s = minutes * 60
    return RouteInfo(s, s, 10000, 0, "green", dt_util.utcnow())


@pytest.fixture
def planner(hass):
    p = Planner(hass, FakeCoordinator(hass), {"notify_services": ["notify.mobile_app_poco", "notify.mobile_app_bow"], "leave_buffer_min": 10, "travel_mode": "DRIVE", "persons": [], "calendars": [], "lookahead_days": 7, "event_duration_min": 90})
    yield p
    p.async_shutdown()


def planned(start):
    return Planned("u1", "Dinner", start, start + timedelta(minutes=90), "p_roma", "Roma Ao Nang", "ok", None, [])


def test_leave_by_computation():
    start = datetime(2026, 12, 18, 19, 0, tzinfo=BKK)
    assert compute_leave_by(start, 22 * 60, 10) == datetime(2026, 12, 18, 18, 28, tzinfo=BKK)


async def test_notifications_go_to_all_services(hass, planner):
    a = async_mock_service(hass, "notify", "mobile_app_poco")
    b = async_mock_service(hass, "notify", "mobile_app_bow")
    await planner.notify("Leave in 10 min", "Roma Ao Nang", "https://nav")
    assert len(a) == 1 and len(b) == 1
    assert a[0].data["data"]["actions"][0]["uri"] == "https://nav"


async def test_only_one_leave_notification_per_event(hass, planner):
    calls = async_mock_service(hass, "notify", "mobile_app_poco")
    async_mock_service(hass, "notify", "mobile_app_bow")
    events = []
    hass.bus.async_listen("dine_out_planner_leave_now", events.append)
    p = planned(dt_util.now() + timedelta(hours=1))
    planner.planned[p.uid] = p
    await planner._send_leave(p.uid)
    await planner._send_leave(p.uid)
    await hass.async_block_till_done()
    assert len(calls) == 1
    assert len(events) == 1


async def test_traffic_update_only_if_shift_over_10_min(hass, planner):
    calls = async_mock_service(hass, "notify", "mobile_app_poco")
    async_mock_service(hass, "notify", "mobile_app_bow")
    p = planned(dt_util.now() + timedelta(hours=3))
    planner.planned[p.uid] = p
    await planner.apply_route(p.uid, route(20))
    first = p.leave_by
    p.leave_sent = True
    await planner.apply_route(p.uid, route(25))  # shift 5 min
    assert len(calls) == 0
    await planner.apply_route(p.uid, route(40))  # shift 20 min vs first
    assert len(calls) == 1
    await planner.apply_route(p.uid, route(60))
    assert len(calls) == 1
    assert p.leave_by == p.start - timedelta(minutes=70)
    assert first == p.start - timedelta(minutes=30)


async def test_scan_reads_calendar_and_reports_problem(hass, planner):
    start = (dt_util.now() + timedelta(days=1)).replace(hour=19, minute=0, second=0, microsecond=0)

    async def get_events(call):
        return {"calendar.family": {"events": [
            {"start": start.isoformat(), "end": (start + timedelta(hours=2)).isoformat(), "summary": "Dinner", "location": "Roma Ao Nang", "description": ""},
            {"start": start.date().isoformat(), "end": (start.date() + timedelta(days=1)).isoformat(), "summary": "Holiday"},
        ]}}

    hass.services.async_register("calendar", "get_events", get_events, supports_response=SupportsResponse.ONLY)
    calls = async_mock_service(hass, "notify", "mobile_app_poco")
    async_mock_service(hass, "notify", "mobile_app_bow")
    problems = []
    hass.bus.async_listen("dine_out_planner_event_problem", problems.append)

    async def matcher(event):
        return "p_roma"

    planner.options["calendars"] = ["calendar.family"]
    planner._match = matcher
    planner._check = lambda place_id, start, end: ("closed", None)
    planner._alternatives = lambda place_id, start, end: ["p_luigi"]
    planner._name = lambda place_id: "Roma Ao Nang"
    await planner.scan()
    await planner.scan()
    await hass.async_block_till_done()
    nxt = planner.next_event()
    assert nxt.place_id == "p_roma" and nxt.status == "closed" and nxt.alternatives == ["p_luigi"]
    assert len(problems) == 1
    assert len(calls) == 1


async def test_scan_survives_google_error_on_one_event(hass, planner):
    from custom_components.dine_out_planner.google_client import GoogleAuthError

    start = (dt_util.now() + timedelta(days=1)).replace(hour=19, minute=0, second=0, microsecond=0)

    async def get_events(call):
        return {"calendar.family": {"events": [
            {"start": start.isoformat(), "end": (start + timedelta(hours=2)).isoformat(), "summary": "Broken", "location": "x"},
            {"start": (start + timedelta(days=1)).isoformat(), "end": (start + timedelta(days=1, hours=2)).isoformat(), "summary": "Dinner", "location": "Roma"},
        ]}}

    hass.services.async_register("calendar", "get_events", get_events, supports_response=SupportsResponse.ONLY)

    async def matcher(event):
        if event.summary == "Broken":
            raise GoogleAuthError("HTTP 403")
        return "p_roma"

    planner.options["calendars"] = ["calendar.family"]
    planner._match = matcher
    planner._check = lambda place_id, start, end: ("ok", None)
    planner._alternatives = lambda place_id, start, end: []
    planner._name = lambda place_id: "Roma Ao Nang"
    await planner.scan()
    assert [p.summary for p in planner.planned.values()] == ["Dinner"]


async def test_leave_notification_uses_home_assistant_language(hass, planner):
    hass.config.language = "de"
    calls = async_mock_service(hass, "notify", "mobile_app_poco")
    async_mock_service(hass, "notify", "mobile_app_bow")
    p = planned(dt_util.now() + timedelta(hours=1))
    p.leave_by = dt_util.now() + timedelta(minutes=10)
    p.route = route(20)
    planner.planned[p.uid] = p
    await planner._send_leave(p.uid)
    assert calls[0].data["title"] == "In 10 Min. losfahren zu Roma Ao Nang"
    assert calls[0].data["message"].startswith("Fahrt ca. 20 Min.")
    assert calls[0].data["data"]["actions"][0]["title"] == "Navigieren"


async def test_problem_text_in_thai_and_unknown_language_falls_back(hass, planner):
    await hass.config.async_set_time_zone("Asia/Bangkok")
    p = Planned("u1", "Dinner", datetime(2026, 12, 19, 19, 0, tzinfo=BKK), datetime(2026, 12, 19, 20, 30, tzinfo=BKK), "p_roma", "Roma Ao Nang", "closed", None, [])
    hass.config.language = "th"
    title, msg = planner._problem_text(p)
    assert title == "ตรวจแผนมื้อนอกบ้าน"
    assert "Roma Ao Nang" in msg and "19:00" in msg
    hass.config.language = "pl"
    title, msg = planner._problem_text(p)
    assert title == "Dinner plan check"
    assert msg == "Roma Ao Nang looks closed at Sat 19:00."
