"""Deep links for navigation, reservation and calls."""
from __future__ import annotations

import re
from typing import Literal
from urllib.parse import quote


def nav_google(place_id: str, name: str, travelmode: str = "driving") -> str:
    return (
        f"https://www.google.com/maps/dir/?api=1&destination={quote(name)}"
        f"&destination_place_id={place_id}&travelmode={travelmode}&dir_action=navigate"
    )


def nav_waze(lat: float, lng: float) -> str:
    return f"https://waze.com/ul?ll={lat},{lng}&navigate=yes"


def maps_link(place_id: str, details: dict) -> str:
    return details.get("googleMapsUri") or f"https://www.google.com/maps/place/?q=place_id:{place_id}"


def call_link(details: dict) -> str | None:
    phone = details.get("internationalPhoneNumber") or details.get("nationalPhoneNumber")
    if not phone:
        return None
    return "tel:" + re.sub(r"[^\d+]", "", phone)


def reserve_link(fav, details: dict, reservable: bool | None) -> tuple[str, Literal["own", "website", "call", "maps"]]:
    if fav.own_link:
        return fav.own_link, "own"
    if reservable and details.get("websiteUri"):
        return details["websiteUri"], "website"
    tel = call_link(details)
    if tel:
        return tel, "call"
    return maps_link(fav.place_id, details), "maps"
