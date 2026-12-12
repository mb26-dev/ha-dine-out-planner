"""Tests for opening hours evaluation."""
from __future__ import annotations

from datetime import date, datetime, timedelta, timezone
from zoneinfo import ZoneInfo

from custom_components.dine_out_planner.hours import Status, evaluate, is_open_between

from .hours_helpers import daily_current, point, regular_daily

BKK = timezone(timedelta(hours=7))
TODAY = date(2026, 12, 15)


def place(current=None, regular=None, status="OPERATIONAL", offset=420):
    p = {"businessStatus": status, "utcOffsetMinutes": offset}
    if current is not None:
        p["currentOpeningHours"] = current
    if regular is not None:
        p["regularOpeningHours"] = regular
    return p


def at(h, m=0, d=TODAY, tz=BKK):
    return datetime(d.year, d.month, d.day, h, m, tzinfo=tz)


def test_open_midday():
    snap = evaluate(place(daily_current(TODAY, 11, 22)), at(13))
    assert snap.status == Status.OPEN
    assert snap.is_open is True
    assert snap.closes_at == at(22)
    assert 0 < snap.fraction_remaining < 1


def test_closing_soon_within_60():
    snap = evaluate(place(daily_current(TODAY, 11, 22)), at(21, 15))
    assert snap.status == Status.CLOSING_SOON


def test_opens_soon_within_60():
    snap = evaluate(place(daily_current(TODAY, 11, 22)), at(10, 30))
    assert snap.status == Status.OPENS_SOON
    assert snap.is_open is False
    assert snap.opens_at == at(11)


def test_closed_far_from_opening():
    snap = evaluate(place(daily_current(TODAY, 11, 22)), at(7))
    assert snap.status == Status.CLOSED


def test_overnight_period_after_midnight():
    current = daily_current(TODAY - timedelta(days=1), 18, 2)
    snap = evaluate(place(current), at(1, 30))
    assert snap.is_open is True
    assert snap.closes_at == at(2)
    assert snap.status == Status.CLOSING_SOON


def test_restaurant_timezone_differs_from_at():
    # Restaurant in Italy (UTC+1), open 12-15. 19:30 Bangkok = 13:30 Italy.
    italy = timezone(timedelta(hours=1))
    snap = evaluate(place(daily_current(TODAY, 12, 15), offset=60), at(19, 30, tz=ZoneInfo("Asia/Bangkok")))
    assert snap.is_open is True
    assert snap.closes_at == datetime(2026, 12, 15, 15, 0, tzinfo=italy)


def test_special_day_closed_overrides_regular():
    current = daily_current(TODAY - timedelta(days=1), 11, 22, days=8, skip={TODAY})
    current["specialDays"] = [{"date": {"year": TODAY.year, "month": TODAY.month, "day": TODAY.day}}]
    snap = evaluate(place(current, regular_daily(11, 22)), at(13))
    assert snap.status == Status.CLOSED
    assert snap.special_day is True


def test_special_day_open_shows_special_hours():
    current = daily_current(TODAY, 11, 22)
    current["specialDays"] = [{"date": {"year": TODAY.year, "month": TODAY.month, "day": TODAY.day}}]
    snap = evaluate(place(current), at(13))
    assert snap.status == Status.SPECIAL_HOURS_TODAY
    assert snap.is_open is True


def test_regular_used_beyond_current_window():
    snap = evaluate(place(daily_current(TODAY, 11, 22), regular_daily(9, 17)), at(10, d=TODAY + timedelta(days=10)))
    assert snap.is_open is True
    assert snap.closes_at == at(17, d=TODAY + timedelta(days=10))


def test_no_opening_hours():
    snap = evaluate(place(), at(13))
    assert snap.status == Status.UNKNOWN
    assert snap.is_open is None


def test_open_24h():
    current = {"periods": [{"open": point(date(2026, 12, 13), 0, with_date=False)}]}
    snap = evaluate(place(regular=current), at(3))
    assert snap.status == Status.OPEN
    assert snap.closes_at is None


def test_business_status_permanently_closed():
    snap = evaluate(place(daily_current(TODAY, 11, 22), status="CLOSED_PERMANENTLY"), at(13))
    assert snap.status == Status.PERMANENTLY_CLOSED
    assert snap.is_open is False


def test_business_status_temporarily_closed():
    snap = evaluate(place(daily_current(TODAY, 11, 22), status="CLOSED_TEMPORARILY"), at(13))
    assert snap.status == Status.TEMPORARILY_CLOSED


def test_is_open_between_closes_early():
    p = place(daily_current(TODAY, 11, 21))
    assert is_open_between(p, at(20), at(21, 30)) == (True, at(21))


def test_is_open_between_fully_open():
    p = place(daily_current(TODAY, 11, 23))
    assert is_open_between(p, at(19), at(20, 30)) == (True, None)


def test_is_open_between_closed():
    p = place(daily_current(TODAY, 11, 15))
    assert is_open_between(p, at(19), at(20, 30)) == (False, None)


def test_is_open_between_unknown():
    assert is_open_between(place(), at(19), at(20)) == (None, None)


def test_week_band_marks_special_and_closed_days():
    from custom_components.dine_out_planner.hours import week

    current = daily_current(TODAY, 11, 22, skip={TODAY + timedelta(days=2)})
    current["specialDays"] = [{"date": {"year": 2026, "month": 12, "day": 17}}]
    days = week(place(current), at(13))
    assert len(days) == 7
    assert days[0]["date"] == "2026-12-15" and days[0]["today"] is True
    assert days[0]["open"] == "11:00" and days[0]["close"] == "22:00"
    assert days[2]["open"] is None and days[2]["special"] is True
