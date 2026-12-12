"""Match calendar events to restaurants and check them against opening hours."""
from __future__ import annotations

import re
from dataclasses import dataclass
from datetime import date, datetime, timedelta
from difflib import SequenceMatcher
from typing import Literal

from .budget import Priority
from .hours import _special_dates, _tz, is_open_between
from .origin import Origin, distance_km

MAPS_LINK = re.compile(r"https?://(?:maps\.app\.goo\.gl|goo\.gl/maps|(?:www\.)?google\.[a-z.]+/maps|maps\.google\.[a-z.]+)\S*", re.I)
FUZZY_THRESHOLD = 0.8
SEARCH_RADIUS_M = 50000


@dataclass
class Event:
    uid: str
    summary: str
    start: datetime | date
    end: datetime | date | None
    location: str
    description: str


@dataclass
class Match:
    event_uid: str
    summary: str
    start: datetime
    end: datetime | None
    place_id: str
    source: Literal["link", "favourite", "search"]


@dataclass
class CheckResult:
    status: Literal["ok", "closes_early", "closed", "special_hours", "unknown"]
    closes_at: datetime | None


def _norm(text: str) -> str:
    return " ".join(re.sub(r"[^\w]+", " ", (text or "").lower()).split())


def _fuzzy_favourite(texts: list[str], favourites) -> str | None:
    best, best_score = None, 0.0
    for fav in favourites:
        name = _norm(fav.name)
        if not name:
            continue
        for text in texts:
            t = _norm(text)
            if not t:
                continue
            if f" {name} " in f" {t} ":
                return fav.place_id
            score = SequenceMatcher(None, name, t).ratio()
            if score > best_score:
                best, best_score = fav.place_id, score
    return best if best_score >= FUZZY_THRESHOLD else None


async def match_event(event: Event, favourites, client, uid_cache: dict[str, str], origin: Origin) -> Match | None:
    """Find the restaurant an event refers to (link, favourite, search)."""
    if not isinstance(event.start, datetime):
        return None
    end = event.end if isinstance(event.end, datetime) else None

    def make(pid: str, source) -> Match:
        return Match(event.uid, event.summary, event.start, end, pid, source)

    link_key = f"link|{event.uid}"
    if uid_cache.get(link_key):
        return make(uid_cache[link_key], "link")
    if link_key not in uid_cache:
        for text in (event.location, event.description):
            link = MAPS_LINK.search(text or "")
            if link:
                pid = await client.resolve_maps_link(link.group(0))
                uid_cache[link_key] = pid
                if pid:
                    return make(pid, "link")
                break
    pid = _fuzzy_favourite([event.location, event.summary], favourites)
    if pid:
        return make(pid, "favourite")
    location = (event.location or "").strip()
    if not location:
        return None
    if event.uid in uid_cache:
        cached = uid_cache[event.uid]
        return make(cached, "search") if cached else None
    results = await client.text_search(location, origin.lat, origin.lng, SEARCH_RADIUS_M, None, False, Priority.CRITICAL)
    if not results:
        uid_cache[event.uid] = None
        return None
    uid_cache[event.uid] = results[0]["id"]
    return make(results[0]["id"], "search")


def _end(start: datetime, end: datetime | None, default_duration_min: int) -> datetime:
    return end if end and end > start else start + timedelta(minutes=default_duration_min)


def check_window(details: dict | None, start: datetime, end: datetime) -> CheckResult:
    if not details:
        return CheckResult("unknown", None)
    is_open, closes = is_open_between(details, start, end)
    if is_open is None:
        return CheckResult("unknown", None)
    if not is_open:
        return CheckResult("closed", None)
    if closes is not None:
        return CheckResult("closes_early", closes)
    local_day = start.astimezone(_tz(details, start.tzinfo)).date()
    if local_day in _special_dates(details):
        return CheckResult("special_hours", None)
    return CheckResult("ok", None)


def check(match: Match, details: dict | None, default_duration_min: int) -> CheckResult:
    return check_window(details, match.start, _end(match.start, match.end, default_duration_min))


def alternatives_for(
    place_id: str, cuisine: str | None, start: datetime, end: datetime, favourites, details: dict[str, dict], origin: Origin, n: int = 3
) -> list[str]:
    scored = []
    for fav in favourites:
        if fav.place_id == place_id or (cuisine and fav.cuisine != cuisine):
            continue
        det = details.get(fav.place_id)
        if not det or is_open_between(det, start, end) != (True, None):
            continue
        loc = det.get("location") or {}
        dist = distance_km(origin.lat, origin.lng, loc.get("latitude", origin.lat), loc.get("longitude", origin.lng))
        scored.append((dist, fav.place_id))
    return [pid for _, pid in sorted(scored)[:n]]


def alternatives(match: Match, favourites, details: dict[str, dict], origin: Origin, default_duration_min: int, n: int = 3) -> list[str]:
    """Up to n favourites of the same cuisine that are open for the whole event."""
    fav = next((f for f in favourites if f.place_id == match.place_id), None)
    cuisine = fav.cuisine if fav else None
    return alternatives_for(match.place_id, cuisine, match.start, _end(match.start, match.end, default_duration_min), favourites, details, origin, n)
