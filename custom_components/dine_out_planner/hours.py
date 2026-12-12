"""Opening-hours evaluation for Places API (New) payloads.

Pure logic, no Home Assistant imports. All calculations happen in the
restaurant's local time (``utcOffsetMinutes``), not in Home Assistant's
time zone, so the status stays correct while travelling.
"""
from __future__ import annotations

from dataclasses import dataclass
from datetime import date, datetime, time, timedelta, timezone
from enum import StrEnum

FAR_PAST = datetime(1970, 1, 1, tzinfo=timezone.utc)
FAR_FUTURE = datetime(2999, 1, 1, tzinfo=timezone.utc)


class Status(StrEnum):
    OPEN = "open"
    CLOSING_SOON = "closing_soon"
    CLOSED = "closed"
    OPENS_SOON = "opens_soon"
    SPECIAL_HOURS_TODAY = "special_hours_today"
    TEMPORARILY_CLOSED = "temporarily_closed"
    PERMANENTLY_CLOSED = "permanently_closed"
    UNKNOWN = "unknown"


@dataclass(frozen=True)
class HoursSnapshot:
    status: Status
    is_open: bool | None
    closes_at: datetime | None
    opens_at: datetime | None
    today_text: str | None
    special_day: bool
    fraction_remaining: float | None

    def as_dict(self) -> dict:
        return {
            "status": str(self.status),
            "is_open": self.is_open,
            "closes_at": self.closes_at.isoformat() if self.closes_at else None,
            "opens_at": self.opens_at.isoformat() if self.opens_at else None,
            "today_text": self.today_text,
            "special_day": self.special_day,
            "fraction_remaining": self.fraction_remaining,
        }


def _tz(place: dict, fallback) -> timezone:
    offset = place.get("utcOffsetMinutes")
    if offset is None:
        return fallback
    return timezone(timedelta(minutes=offset))


def _gday(d: date) -> int:
    return (d.weekday() + 1) % 7


def _pdate(p: dict) -> date | None:
    d = p.get("date")
    if not d:
        return None
    return date(d["year"], d["month"], d["day"])


def _special_dates(place: dict) -> set[date]:
    cur = place.get("currentOpeningHours") or {}
    return {date(s["date"]["year"], s["date"]["month"], s["date"]["day"]) for s in cur.get("specialDays", []) if s.get("date")}


def _has_hours(place: dict) -> bool:
    return bool((place.get("currentOpeningHours") or {}).get("periods")) or bool(
        (place.get("regularOpeningHours") or {}).get("periods")
    )


def _is_always_open(periods: list[dict]) -> bool:
    return len(periods) == 1 and "close" not in periods[0] and periods[0]["open"].get("hour", 0) == 0 and periods[0]["open"].get("minute", 0) == 0


def _current_intervals(place: dict, tz) -> tuple[dict[date, list[tuple[datetime, datetime]]], date | None, date | None]:
    """Intervals from dated current periods, keyed by local open date."""
    periods = (place.get("currentOpeningHours") or {}).get("periods") or []
    out: dict[date, list] = {}
    dates: list[date] = []
    for per in periods:
        od = _pdate(per["open"])
        if od is None:
            continue
        start = datetime.combine(od, time(per["open"].get("hour", 0), per["open"].get("minute", 0)), tz)
        if "close" in per:
            cd = _pdate(per["close"]) or od
            end = datetime.combine(cd, time(per["close"].get("hour", 0), per["close"].get("minute", 0)), tz)
        else:
            end = start + timedelta(days=1)
        out.setdefault(od, []).append((start, end))
        dates.append(od)
    specials = _special_dates(place)
    allds = dates + list(specials)
    if not allds:
        return out, None, None
    return out, min(allds), max(allds)


def _regular_for(place: dict, d: date, tz) -> list[tuple[datetime, datetime]]:
    periods = (place.get("regularOpeningHours") or {}).get("periods") or []
    if _is_always_open(periods):
        start = datetime.combine(d, time(0, 0), tz)
        return [(start, start + timedelta(days=1))]
    out = []
    for per in periods:
        if per["open"].get("day") != _gday(d):
            continue
        start = datetime.combine(d, time(per["open"].get("hour", 0), per["open"].get("minute", 0)), tz)
        if "close" in per:
            delta = (per["close"].get("day", per["open"]["day"]) - per["open"]["day"]) % 7
            end = datetime.combine(d + timedelta(days=delta), time(per["close"].get("hour", 0), per["close"].get("minute", 0)), tz)
            if end <= start:
                end += timedelta(days=7)
        else:
            end = start + timedelta(days=1)
        out.append((start, end))
    return out


def _intervals_for_date(place: dict, d: date, tz, cur, lo, hi) -> list[tuple[datetime, datetime]]:
    if d in cur:
        return cur[d]
    if lo is not None and lo <= d <= hi:
        return []  # inside the current window without a period: closed that day
    return _regular_for(place, d, tz)


def _intervals(place: dict, local_day: date, tz, before: int = 1, after: int = 8) -> list[tuple[datetime, datetime]]:
    cur, lo, hi = _current_intervals(place, tz)
    ivs: list[tuple[datetime, datetime]] = []
    for i in range(-before, after):
        ivs.extend(_intervals_for_date(place, local_day + timedelta(days=i), tz, cur, lo, hi))
    ivs.sort()
    merged: list[list[datetime]] = []
    for s, e in ivs:
        if merged and s <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], e)
        else:
            merged.append([s, e])
    return [(s, e) for s, e in merged]


def _today_text(place: dict, local_day: date) -> str | None:
    for key in ("currentOpeningHours", "regularOpeningHours"):
        desc = (place.get(key) or {}).get("weekdayDescriptions")
        if desc and len(desc) == 7:
            return desc[local_day.weekday()]
    return None


def evaluate(place: dict, at: datetime, soon_min: int = 60) -> HoursSnapshot:
    """Evaluate a place's status at the given (timezone-aware) moment."""
    tz = _tz(place, at.tzinfo)
    local = at.astimezone(tz)
    today = local.date()
    special = today in _special_dates(place)
    text = _today_text(place, today)
    bstatus = place.get("businessStatus")
    if bstatus == "CLOSED_PERMANENTLY":
        return HoursSnapshot(Status.PERMANENTLY_CLOSED, False, None, None, text, special, None)
    if bstatus == "CLOSED_TEMPORARILY":
        return HoursSnapshot(Status.TEMPORARILY_CLOSED, False, None, None, text, special, None)
    if not _has_hours(place):
        return HoursSnapshot(Status.UNKNOWN, None, None, None, text, special, None)

    soon = timedelta(minutes=soon_min)
    ivs = _intervals(place, today, tz)
    for start, end in ivs:
        if start <= local < end:
            always = end - start >= timedelta(days=7)
            closes = None if always else end
            frac = None if always else max(0.0, min(1.0, (end - local) / (end - start)))
            if closes is not None and closes - local <= soon:
                status = Status.CLOSING_SOON
            elif special:
                status = Status.SPECIAL_HOURS_TODAY
            else:
                status = Status.OPEN
            return HoursSnapshot(status, True, closes, None, text, special, frac)
    upcoming = [s for s, _ in ivs if s > local]
    opens = min(upcoming) if upcoming else None
    status = Status.OPENS_SOON if opens is not None and opens - local <= soon else Status.CLOSED
    return HoursSnapshot(status, False, None, opens, text, special, None)


def is_open_between(place: dict, start: datetime, end: datetime) -> tuple[bool | None, datetime | None]:
    """Is the place open at ``start``, and does it close before ``end``?"""
    if not _has_hours(place):
        return None, None
    tz = _tz(place, start.tzinfo)
    local = start.astimezone(tz)
    for s, e in _intervals(place, local.date(), tz):
        if s <= local < e:
            return True, (e if e < end.astimezone(tz) else None)
    return False, None


def week(place: dict, at: datetime) -> list[dict]:
    """Seven-day band starting today (restaurant local time) for the card."""
    tz = _tz(place, at.tzinfo)
    today = at.astimezone(tz).date()
    cur, lo, hi = _current_intervals(place, tz)
    specials = _special_dates(place)
    known = _has_hours(place)
    out = []
    for i in range(7):
        d = today + timedelta(days=i)
        ivs = _intervals_for_date(place, d, tz, cur, lo, hi) if known else []
        out.append(
            {
                "date": d.isoformat(),
                "weekday": d.strftime("%a"),
                "today": i == 0,
                "open": ivs[0][0].strftime("%H:%M") if ivs else None,
                "close": ivs[-1][1].strftime("%H:%M") if ivs else None,
                "special": d in specials,
                "known": known,
            }
        )
    return out
