"""Builders for Places (New) opening-hours payloads used in tests."""
from __future__ import annotations

from datetime import date, timedelta


def gday(d: date) -> int:
    """Google day index: 0 = Sunday."""
    return (d.weekday() + 1) % 7


def point(d: date, hour: int, minute: int = 0, with_date: bool = True) -> dict:
    p = {"day": gday(d), "hour": hour, "minute": minute}
    if with_date:
        p["date"] = {"year": d.year, "month": d.month, "day": d.day}
    return p


def daily_current(start: date, open_h: int, close_h: int, days: int = 7, skip=()):
    """currentOpeningHours with one period per day; close_h < open_h = overnight."""
    periods = []
    for i in range(days):
        d = start + timedelta(days=i)
        if d in skip:
            continue
        close_d = d + timedelta(days=1) if close_h <= open_h else d
        periods.append({"open": point(d, open_h), "close": point(close_d, close_h)})
    return {"periods": periods}


def regular_daily(open_h: int, close_h: int):
    periods = []
    base = date(2026, 12, 13)  # a Sunday
    for i in range(7):
        d = base + timedelta(days=i)
        close_d = d + timedelta(days=1) if close_h <= open_h else d
        periods.append({"open": point(d, open_h, with_date=False), "close": point(close_d, close_h, with_date=False)})
    return {"periods": periods, "weekdayDescriptions": [f"Day {i}: {open_h}-{close_h}" for i in range(7)]}
