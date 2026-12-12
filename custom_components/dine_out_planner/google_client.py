"""Client for Google Places API (New) and Routes API.

The API key is only ever sent in the ``X-Goog-Api-Key`` header and never
appears in URLs, logs or return values.
"""
from __future__ import annotations

import re
from dataclasses import asdict, dataclass
from datetime import datetime
from typing import Any, Literal
from urllib.parse import parse_qs, unquote_plus, urlparse

import aiohttp

from homeassistant.util import dt as dt_util

from .budget import BudgetExceeded, BudgetGuard, Priority, SkuClass
from .const import TRAFFIC_GREEN_MAX, TRAFFIC_YELLOW_MAX

PLACES = "https://places.googleapis.com/v1"
MATRIX_URL = "https://routes.googleapis.com/distanceMatrix/v2:computeRouteMatrix"
ROUTE_URL = "https://routes.googleapis.com/directions/v2:computeRoutes"
TIMEOUT = aiohttp.ClientTimeout(total=20)

# Opening hours, rating, phone and website are Enterprise fields, so the
# details request is billed as "Place Details Enterprise" either way. One
# request per favourite per day keeps this inside the free monthly volume.
FIELDS_DETAILS = ",".join(
    [
        "id",
        "displayName",
        "primaryType",
        "types",
        "location",
        "businessStatus",
        "utcOffsetMinutes",
        "currentOpeningHours",
        "regularOpeningHours",
        "rating",
        "userRatingCount",
        "nationalPhoneNumber",
        "internationalPhoneNumber",
        "websiteUri",
        "googleMapsUri",
        "photos",
        "formattedAddress",
    ]
)
FIELDS_RESERVABLE = "reservable"
# rating and currentOpeningHours.openNow lift the search to the Enterprise
# SKU. Both are required by the spec (search results show open/closed and
# rating), so the search is budgeted as its own class.
FIELDS_SEARCH = ",".join(
    [
        "places.id",
        "places.displayName",
        "places.location",
        "places.primaryType",
        "places.types",
        "places.rating",
        "places.currentOpeningHours.openNow",
        "places.formattedAddress",
    ]
)
FIELDS_MATRIX = "originIndex,destinationIndex,duration,staticDuration,distanceMeters,condition"
FIELDS_ROUTE = "routes.duration,routes.staticDuration,routes.distanceMeters"

TRAFFIC_MODES = {"DRIVE", "TWO_WHEELER"}
MODE_SKU = {"DRIVE": SkuClass.ROUTES, "WALK": SkuClass.ROUTES, "TWO_WHEELER": SkuClass.ROUTES}


class GoogleApiError(Exception):
    """Generic API failure."""


class GoogleAuthError(GoogleApiError):
    """API key invalid or API not enabled."""


class GoogleQuotaError(GoogleApiError):
    """Quota exhausted at Google's side."""


@dataclass
class RouteInfo:
    duration_s: int
    static_duration_s: int
    distance_m: int
    delay_s: int
    traffic_level: Literal["green", "yellow", "red"]
    fetched_at: datetime

    def as_dict(self) -> dict:
        d = asdict(self)
        d["fetched_at"] = self.fetched_at.isoformat()
        return d


def _secs(value: str | None) -> int:
    if not value:
        return 0
    return int(float(value.rstrip("s")))


def traffic_level(delay_s: int, static_s: int) -> Literal["green", "yellow", "red"]:
    ratio = delay_s / static_s if static_s else 0
    if ratio < TRAFFIC_GREEN_MAX:
        return "green"
    if ratio <= TRAFFIC_YELLOW_MAX:
        return "yellow"
    return "red"


def _route_info(duration: str | None, static: str | None, distance: int | None) -> RouteInfo:
    dur = _secs(duration)
    sta = _secs(static) or dur
    delay = max(0, dur - sta)
    return RouteInfo(dur, sta, int(distance or 0), delay, traffic_level(delay, sta), dt_util.utcnow())


def _latlng(lat: float, lng: float) -> dict:
    return {"location": {"latLng": {"latitude": lat, "longitude": lng}}}


class GoogleClient:
    """Thin async client with budget enforcement."""

    def __init__(self, session: aiohttp.ClientSession, api_key: str, budget: BudgetGuard, language: str = "en") -> None:
        self._session = session
        self._key = api_key
        self.budget = budget
        self._lang = language
        self.home: tuple[float, float] | None = None

    def _headers(self, mask: str) -> dict:
        return {"X-Goog-Api-Key": self._key, "X-Goog-FieldMask": mask, "Content-Type": "application/json"}

    async def _call(self, method: str, url: str, mask: str, sku: SkuClass, priority: Priority, units: int = 1, **kw) -> Any:
        if not self.budget.allow(sku, priority, units):
            raise BudgetExceeded(sku)
        try:
            async with self._session.request(method, url, headers=self._headers(mask), timeout=TIMEOUT, **kw) as resp:
                if resp.status in (401, 403):
                    raise GoogleAuthError(f"HTTP {resp.status}")
                if resp.status == 429:
                    raise GoogleQuotaError("HTTP 429")
                if resp.status >= 400:
                    raise GoogleApiError(f"HTTP {resp.status}")
                data = await resp.json(content_type=None)
        except aiohttp.ClientError as err:
            raise GoogleApiError(type(err).__name__) from err
        await self.budget.record(sku, units)
        return data

    async def details(self, place_id: str, priority: Priority) -> dict:
        return await self._call(
            "GET", f"{PLACES}/places/{place_id}", FIELDS_DETAILS, SkuClass.DETAILS, priority, params={"languageCode": self._lang}
        )

    async def details_reservable(self, place_id: str) -> bool | None:
        data = await self._call("GET", f"{PLACES}/places/{place_id}", FIELDS_RESERVABLE, SkuClass.DETAILS_ATMOSPHERE, Priority.NORMAL)
        return data.get("reservable")

    async def text_search(
        self,
        query: str,
        lat: float,
        lng: float,
        radius_m: int,
        included_type: str | None,
        open_now: bool,
        priority: Priority = Priority.NORMAL,
    ) -> list[dict]:
        body: dict[str, Any] = {
            "textQuery": query,
            "pageSize": 20,
            "languageCode": self._lang,
            "locationBias": {"circle": {"center": {"latitude": lat, "longitude": lng}, "radius": float(min(radius_m, 50000))}},
        }
        if included_type:
            body["includedType"] = included_type
        if open_now:
            body["openNow"] = True
        data = await self._call("POST", f"{PLACES}/places:searchText", FIELDS_SEARCH, SkuClass.SEARCH, priority, json=body)
        return data.get("places", [])

    async def photo_url(self, photo_name: str, max_px: int = 800) -> str:
        data = await self._call(
            "GET",
            f"{PLACES}/{photo_name}/media",
            "photoUri",
            SkuClass.PHOTO,
            Priority.NORMAL,
            params={"maxWidthPx": str(max_px), "skipHttpRedirect": "true"},
        )
        return data["photoUri"]

    async def route_matrix(
        self, origin: tuple[float, float], destinations: list[str], mode: str, priority: Priority
    ) -> dict[str, RouteInfo]:
        if not destinations:
            return {}
        mode = mode.upper()
        body: dict[str, Any] = {
            "origins": [{"waypoint": _latlng(*origin)}],
            "destinations": [{"waypoint": {"placeId": pid}} for pid in destinations],
            "travelMode": mode,
        }
        if mode in TRAFFIC_MODES:
            body["routingPreference"] = "TRAFFIC_AWARE"
        data = await self._call("POST", MATRIX_URL, FIELDS_MATRIX, SkuClass.MATRIX, priority, units=len(destinations), json=body)
        out: dict[str, RouteInfo] = {}
        for el in data or []:
            if el.get("condition") != "ROUTE_EXISTS" or "duration" not in el:
                continue
            out[destinations[el.get("destinationIndex", 0)]] = _route_info(el.get("duration"), el.get("staticDuration"), el.get("distanceMeters"))
        return out

    async def route(
        self, origin: tuple[float, float], place_id: str, mode: str, departure: datetime | None, priority: Priority
    ) -> RouteInfo:
        mode = mode.upper()
        body: dict[str, Any] = {
            "origin": _latlng(*origin),
            "destination": {"placeId": place_id},
            "travelMode": mode,
        }
        if mode in TRAFFIC_MODES:
            body["routingPreference"] = "TRAFFIC_AWARE"
            if departure is not None and departure > dt_util.utcnow():
                body["departureTime"] = departure.astimezone(dt_util.UTC).isoformat().replace("+00:00", "Z")
        data = await self._call("POST", ROUTE_URL, FIELDS_ROUTE, MODE_SKU.get(mode, SkuClass.ROUTES), priority, json=body)
        routes = data.get("routes") or []
        if not routes:
            raise GoogleApiError("no route")
        r = routes[0]
        return _route_info(r.get("duration"), r.get("staticDuration"), r.get("distanceMeters"))

    async def resolve_maps_link(self, url: str) -> str | None:
        """Turn a Google Maps link (incl. short links) into a place_id."""
        url = url.strip()
        if not url:
            return None
        host = urlparse(url).netloc
        if host in ("maps.app.goo.gl", "goo.gl") or host.endswith(".app.goo.gl"):
            try:
                async with self._session.get(url, allow_redirects=True, timeout=TIMEOUT) as resp:
                    url = str(resp.url)
            except aiohttp.ClientError:
                return None
        parsed = urlparse(url)
        qs = parse_qs(parsed.query)
        for key in ("query_place_id", "destination_place_id", "place_id"):
            if qs.get(key):
                return qs[key][0]
        m = re.search(r"place_id:([A-Za-z0-9_-]+)", unquote_plus(url))
        if m:
            return m.group(1)
        name = None
        lat = lng = None
        m = re.search(r"/maps/place/([^/@]+)", parsed.path)
        if m:
            name = unquote_plus(m.group(1))
        m = re.search(r"@(-?\d+\.\d+),(-?\d+\.\d+)", url)
        if m:
            lat, lng = float(m.group(1)), float(m.group(2))
        if not name and qs.get("q"):
            name = qs["q"][0]
        if not name and qs.get("query"):
            name = qs["query"][0]
        if not name:
            return None
        if lat is None:
            lat, lng = self.home or (0.0, 0.0)
            radius = 50000
        else:
            radius = 500
        results = await self.text_search(name, lat, lng, radius, None, False, Priority.CRITICAL)
        return results[0]["id"] if results else None


async def validate_key(session: aiohttp.ClientSession, api_key: str, lat: float, lng: float) -> None:
    """Check the key with an IDs-only text search (Essentials, not budgeted)."""
    body = {
        "textQuery": "restaurant",
        "pageSize": 1,
        "locationBias": {"circle": {"center": {"latitude": lat, "longitude": lng}, "radius": 1000.0}},
    }
    headers = {"X-Goog-Api-Key": api_key, "X-Goog-FieldMask": "places.id", "Content-Type": "application/json"}
    try:
        async with session.post(f"{PLACES}/places:searchText", json=body, headers=headers, timeout=TIMEOUT) as resp:
            if resp.status in (400, 401, 403):
                raise GoogleAuthError(f"HTTP {resp.status}")
            if resp.status >= 400:
                raise GoogleApiError(f"HTTP {resp.status}")
    except aiohttp.ClientError as err:
        raise GoogleApiError(type(err).__name__) from err
