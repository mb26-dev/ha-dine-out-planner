"""Shared operations used by the websocket API and services."""
from __future__ import annotations

from datetime import date

from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.util import dt as dt_util

from .budget import Priority
from .const import CONF_NAV_APP, CONF_RADIUS, CONF_TRAVEL_MODE, DOMAIN
from .cuisine import as_list, from_place_types, match_query
from .favourites import Favourite
from .hours import week
from .links import call_link, maps_link, nav_google, nav_waze, reserve_link
from .origin import distance_km


def get_runtime(hass: HomeAssistant):
    entries = hass.config_entries.async_loaded_entries(DOMAIN)
    if not entries:
        raise HomeAssistantError("Dine Out Planner is not set up")
    return entries[0].runtime_data


def favourite_payload(rt, fav: Favourite) -> dict:
    coord = rt.coordinator
    det = coord.data.details.get(fav.place_id) or {}
    snap = coord.data.hours.get(fav.place_id)
    route = coord.data.routes.get(fav.place_id)
    loc = det.get("location") or {}
    reservable = rt.extra.get("reservable", {}).get(fav.place_id)
    reserve, kind = reserve_link(fav, det, reservable)
    photo = rt.extra.get("photos", {}).get(fav.place_id)
    dist = coord.distance_to(fav.place_id)
    return {
        "place_id": fav.place_id,
        "name": fav.name,
        "cuisine": fav.cuisine,
        "note": fav.note,
        "own_link": fav.own_link,
        "order": fav.order,
        "known": bool(det),
        "hours": snap.as_dict() if snap else None,
        "week": week(det, dt_util.now()) if det else [],
        "rating": det.get("rating"),
        "rating_count": det.get("userRatingCount"),
        "address": det.get("formattedAddress"),
        "distance_km": round(dist, 1) if dist is not None else None,
        "route": route.as_dict() if route else None,
        "links": {
            "nav_google": nav_google(fav.place_id, fav.name),
            "nav_waze": nav_waze(loc["latitude"], loc["longitude"]) if loc else None,
            "reserve": reserve,
            "reserve_kind": kind,
            "reservable_hint": reservable,
            "call": call_link(det),
            "maps": maps_link(fav.place_id, det),
            "website": det.get("websiteUri"),
        },
        "photo": photo[0] if photo and photo[1] == date.today().isoformat() else None,
        "has_photo": bool(det.get("photos")),
    }


def build_state(rt) -> dict:
    coord = rt.coordinator
    origin = coord.data.origin
    nxt = rt.planner.next_event() if rt.planner else None
    return {
        "origin": origin.as_dict() if origin else None,
        "favourites": [favourite_payload(rt, f) for f in rt.store.favourites],
        "nearby": coord.nearby_ids(origin) if origin else [],
        "radius_km": coord.options[CONF_RADIUS],
        "next_event": nxt.as_dict(rt.planner._name) if nxt else None,
        "budget": {"max_pct": rt.budget.max_pct(), "usage": rt.budget.usage()},
        "cuisines": as_list(),
        "nav_app": coord.options[CONF_NAV_APP],
        "travel_mode": str(coord.options.get(CONF_TRAVEL_MODE) or "drive").lower(),
        "now": dt_util.now().isoformat(),
    }


async def search(rt, query: str, open_now: bool = False, radius_km: float | None = None) -> dict:
    coord = rt.coordinator
    origin = coord.data.origin or coord._origin()
    radius = float(radius_km or coord.options[CONF_RADIUS])
    cuisine = match_query(query)
    places = await rt.client.text_search(
        query, origin.lat, origin.lng, int(radius * 1000), cuisine.place_types[0] if cuisine else None, open_now, Priority.NORMAL
    )
    results = []
    for p in places:
        loc = p.get("location") or {}
        dist = distance_km(origin.lat, origin.lng, loc["latitude"], loc["longitude"]) if loc else None
        if dist is not None and dist > radius:
            # Google treats the radius as a preference; the chip promises a limit.
            continue
        results.append(
            {
                "place_id": p["id"],
                "name": (p.get("displayName") or {}).get("text", ""),
                "cuisine": from_place_types(p.get("types") or [p.get("primaryType", "")]),
                "address": p.get("formattedAddress"),
                "distance_km": round(dist, 1) if dist is not None else None,
                "rating": p.get("rating"),
                "open_now": (p.get("currentOpeningHours") or {}).get("openNow"),
                "is_favourite": rt.store.get(p["id"]) is not None,
            }
        )
    results.sort(key=lambda r: (r["distance_km"] is None, r["distance_km"] or 0))
    return {"query": query, "cuisine": cuisine.tag if cuisine else None, "results": results}


async def add_favourite(rt, place_id: str, name: str | None = None, cuisine: str | None = None) -> dict:
    if rt.store.get(place_id):
        return {"added": False, "reservable": rt.extra.get("reservable", {}).get(place_id)}
    if not name or not cuisine:
        det = await rt.client.details(place_id, Priority.NORMAL)
        name = name or (det.get("displayName") or {}).get("text") or place_id
        cuisine = cuisine or from_place_types(det.get("types") or [])
    try:
        reservable = await rt.client.details_reservable(place_id)
    except Exception:  # noqa: BLE001 - the hint is optional
        reservable = None
    rt.extra.setdefault("reservable", {})[place_id] = reservable
    await rt.store.add(Favourite(place_id, name, cuisine, None, None, 0))
    return {"added": True, "reservable": reservable}


async def photo(rt, place_id: str) -> str | None:
    cache = rt.extra.setdefault("photos", {})
    today = date.today().isoformat()
    if place_id in cache and cache[place_id][1] == today:
        return cache[place_id][0]
    det = rt.coordinator.data.details.get(place_id) or {}
    photos = det.get("photos") or []
    if not photos:
        return None
    url = await rt.client.photo_url(photos[0]["name"])
    cache[place_id] = (url, today)
    if rt.coordinator is not None:
        rt.coordinator.save_cache()
    return url
