"""Where the group currently is."""
from __future__ import annotations

from dataclasses import asdict, dataclass
from math import asin, cos, radians, sin, sqrt
from typing import Literal

from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util


@dataclass
class Origin:
    lat: float
    lng: float
    source: Literal["home", "gps", "home_fallback"]
    person: str | None
    age_min: float | None

    def as_dict(self) -> dict:
        return asdict(self)


def _home(hass: HomeAssistant) -> tuple[float, float]:
    zone = hass.states.get("zone.home")
    if zone and "latitude" in zone.attributes:
        return float(zone.attributes["latitude"]), float(zone.attributes["longitude"])
    return float(hass.config.latitude), float(hass.config.longitude)


def resolve_origin(hass: HomeAssistant, persons: list[str], stale_min: int) -> Origin:
    """First person with a usable location wins; otherwise home."""
    now = dt_util.utcnow()
    for entity_id in persons:
        st = hass.states.get(entity_id)
        if st is None:
            continue
        age = (now - st.last_updated).total_seconds() / 60
        if st.state == "home":
            lat, lng = _home(hass)
            return Origin(lat, lng, "home", entity_id, age)
        lat, lng = st.attributes.get("latitude"), st.attributes.get("longitude")
        if lat is None or lng is None or age > stale_min:
            continue
        return Origin(float(lat), float(lng), "gps", entity_id, age)
    lat, lng = _home(hass)
    return Origin(lat, lng, "home_fallback", None, None)


def distance_km(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    p1, p2 = radians(lat1), radians(lat2)
    dp, dl = p2 - p1, radians(lng2 - lng1)
    a = sin(dp / 2) ** 2 + cos(p1) * cos(p2) * sin(dl / 2) ** 2
    return 2 * 6371.0 * asin(sqrt(a))


def moved_km(a: Origin, b: Origin) -> float:
    return distance_km(a.lat, a.lng, b.lat, b.lng)
