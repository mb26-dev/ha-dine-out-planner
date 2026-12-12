"""Tests for group origin resolution."""
from __future__ import annotations

from datetime import timedelta

from homeassistant.util import dt as dt_util

from custom_components.dine_out_planner.origin import moved_km, resolve_origin

PERSONS = ["person.magnus", "person.bow"]


def set_person(hass, entity, state, lat=None, lng=None, age_min=0):
    attrs = {}
    if lat is not None:
        attrs = {"latitude": lat, "longitude": lng}
    hass.states.async_set(entity, state, attrs)
    st = hass.states.get(entity)
    object.__setattr__(st, "last_updated", dt_util.utcnow() - timedelta(minutes=age_min))


async def test_origin_home_zone_uses_zone_coords(hass):
    hass.config.latitude, hass.config.longitude = 8.03, 98.82
    set_person(hass, "person.magnus", "home", 8.0301, 98.8202)
    o = resolve_origin(hass, PERSONS, 30)
    assert (o.lat, o.lng, o.source, o.person) == (8.03, 98.82, "home", "person.magnus")


async def test_origin_first_person_with_fresh_gps(hass):
    set_person(hass, "person.magnus", "not_home", 43.7, 11.2, age_min=90)
    set_person(hass, "person.bow", "not_home", 43.8, 11.3, age_min=2)
    o = resolve_origin(hass, PERSONS, 30)
    assert (o.lat, o.source, o.person) == (43.8, "gps", "person.bow")
    assert 1.5 < o.age_min < 2.5


async def test_origin_all_stale_home_fallback(hass):
    hass.config.latitude, hass.config.longitude = 8.03, 98.82
    set_person(hass, "person.magnus", "not_home", 43.7, 11.2, age_min=90)
    set_person(hass, "person.bow", "unknown")
    o = resolve_origin(hass, PERSONS, 30)
    assert (o.lat, o.lng, o.source, o.person) == (8.03, 98.82, "home_fallback", None)


async def test_origin_missing_entities_home_fallback(hass):
    o = resolve_origin(hass, ["person.nobody"], 30)
    assert o.source == "home_fallback"


def test_moved_km():
    from custom_components.dine_out_planner.origin import Origin

    a = Origin(8.0, 98.8, "gps", None, 0)
    b = Origin(8.01, 98.8, "gps", None, 0)
    assert 1.0 < moved_km(a, b) < 1.2
