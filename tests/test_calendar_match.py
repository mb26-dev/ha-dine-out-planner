"""Tests for calendar event matching and checks."""
from __future__ import annotations

from datetime import date, datetime, timedelta, timezone

from custom_components.dine_out_planner.calendar_match import Event, alternatives, check, match_event
from custom_components.dine_out_planner.favourites import Favourite
from custom_components.dine_out_planner.origin import Origin

from .hours_helpers import daily_current

BKK = timezone(timedelta(hours=7))
DAY = date(2026, 12, 18)
ORIGIN = Origin(8.03, 98.82, "home", "person.magnus", 0)

FAVS = [
    Favourite("p_roma", "Roma Ao Nang", "italian", None, None, 0),
    Favourite("p_hom", "Hom Dee Noodles", "thai", None, None, 1),
    Favourite("p_luigi", "Luigi Trattoria", "italian", None, None, 2),
    Favourite("p_far", "Far Italian", "italian", None, None, 3),
]


class FakeClient:
    def __init__(self):
        self.searches = 0

    async def resolve_maps_link(self, url):
        return "p_link"

    async def text_search(self, query, lat, lng, radius_m, included_type, open_now, priority=None):
        self.searches += 1
        return [{"id": "p_searched"}]


def ev(summary="Dinner", location="", description="", start=None, end=None, uid="u1"):
    start = start or datetime(2026, 12, 18, 19, 0, tzinfo=BKK)
    return Event(uid, summary, start, end, location, description)


def det(open_h, close_h, lat=8.03, lng=98.82, skip=(), special=()):
    cur = daily_current(DAY - timedelta(days=1), open_h, close_h, days=5, skip=set(skip))
    cur["specialDays"] = [{"date": {"year": d.year, "month": d.month, "day": d.day}} for d in special]
    return {"utcOffsetMinutes": 420, "businessStatus": "OPERATIONAL", "currentOpeningHours": cur, "location": {"latitude": lat, "longitude": lng}}


async def test_match_by_maps_link_in_description():
    m = await match_event(ev(description="Table booked https://maps.app.goo.gl/xyz see you"), FAVS, FakeClient(), {}, ORIGIN)
    assert (m.place_id, m.source) == ("p_link", "link")


async def test_match_by_fuzzy_favourite_name():
    m = await match_event(ev(summary="Dinner", location="Roma Ao-Nang"), FAVS, FakeClient(), {}, ORIGIN)
    assert (m.place_id, m.source) == ("p_roma", "favourite")
    m = await match_event(ev(summary="Dinner at Hom Dee Noodles"), FAVS, FakeClient(), {}, ORIGIN)
    assert m.place_id == "p_hom"


async def test_unknown_location_searches_once_and_caches_uid():
    client, cache = FakeClient(), {}
    for _ in range(2):
        m = await match_event(ev(location="Some New Bistro, Krabi"), FAVS, client, cache, ORIGIN)
        assert (m.place_id, m.source) == ("p_searched", "search")
    assert client.searches == 1
    assert cache == {"u1": "p_searched"}


async def test_event_without_location_ignored():
    assert await match_event(ev(summary="Dentist"), FAVS, FakeClient(), {}, ORIGIN) is None


async def test_all_day_event_ignored():
    e = Event("u2", "Roma Ao Nang", DAY, None, "Roma Ao Nang", "")
    assert await match_event(e, FAVS, FakeClient(), {}, ORIGIN) is None


async def test_check_ok():
    m = await match_event(ev(location="Roma Ao Nang"), FAVS, FakeClient(), {}, ORIGIN)
    r = check(m, det(11, 23), 90)
    assert r.status == "ok" and r.closes_at is None


async def test_check_closed_on_special_day():
    m = await match_event(ev(location="Roma Ao Nang"), FAVS, FakeClient(), {}, ORIGIN)
    assert check(m, det(11, 23, skip={DAY}, special={DAY}), 90).status == "closed"


async def test_check_special_hours_when_open():
    m = await match_event(ev(location="Roma Ao Nang"), FAVS, FakeClient(), {}, ORIGIN)
    assert check(m, det(11, 23, special={DAY}), 90).status == "special_hours"


async def test_check_closes_early_returns_time():
    m = await match_event(ev(location="Roma Ao Nang"), FAVS, FakeClient(), {}, ORIGIN)
    r = check(m, det(11, 20), 90)
    assert r.status == "closes_early"
    assert r.closes_at == datetime(2026, 12, 18, 20, 0, tzinfo=BKK)


async def test_check_no_hours_is_unknown_not_closed():
    m = await match_event(ev(location="Roma Ao Nang"), FAVS, FakeClient(), {}, ORIGIN)
    assert check(m, {"businessStatus": "OPERATIONAL"}, 90).status == "unknown"
    assert check(m, None, 90).status == "unknown"


async def test_alternatives_same_cuisine_open_sorted_by_distance():
    m = await match_event(ev(location="Roma Ao Nang"), FAVS, FakeClient(), {}, ORIGIN)
    details = {
        "p_roma": det(11, 18),
        "p_hom": det(11, 23),
        "p_luigi": det(11, 23, lat=8.05),
        "p_far": det(11, 23, lat=8.20),
    }
    details_closed = {**details, "p_luigi": det(11, 19)}
    assert alternatives(m, FAVS, details, ORIGIN, 90) == ["p_luigi", "p_far"]
    assert alternatives(m, FAVS, details_closed, ORIGIN, 90) == ["p_far"]


class CountingClient(FakeClient):
    def __init__(self, results=None):
        super().__init__()
        self.links = 0
        self.results = results

    async def resolve_maps_link(self, url):
        self.links += 1
        return "p_link"

    async def text_search(self, *a, **kw):
        self.searches += 1
        return self.results if self.results is not None else [{"id": "p_searched"}]


async def test_link_resolution_cached_per_uid():
    client, cache = CountingClient(), {}
    for _ in range(3):
        m = await match_event(ev(description="https://maps.app.goo.gl/xyz"), FAVS, client, cache, ORIGIN)
        assert m.place_id == "p_link"
    assert client.links == 1


async def test_search_without_result_cached_as_negative():
    client, cache = CountingClient(results=[]), {}
    for _ in range(3):
        assert await match_event(ev(location="Nowhere Bistro"), FAVS, client, cache, ORIGIN) is None
    assert client.searches == 1
