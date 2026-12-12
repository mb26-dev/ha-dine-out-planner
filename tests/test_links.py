"""Tests for navigation, reservation and call links."""
from __future__ import annotations

from custom_components.dine_out_planner.favourites import Favourite
from custom_components.dine_out_planner.links import call_link, nav_google, nav_waze, reserve_link

DETAILS = {
    "id": "ChIJ_roma",
    "internationalPhoneNumber": "+66 75 123 456",
    "websiteUri": "https://roma.example",
    "googleMapsUri": "https://maps.google.com/?cid=1",
}


def fav(own=None):
    return Favourite("ChIJ_roma", "Roma Ao Nang", "italian", own, None, 0)


def test_nav_google_format():
    assert nav_google("ChIJ_roma", "Roma Ao Nang") == (
        "https://www.google.com/maps/dir/?api=1&destination=Roma%20Ao%20Nang"
        "&destination_place_id=ChIJ_roma&travelmode=driving&dir_action=navigate"
    )


def test_nav_waze():
    assert nav_waze(8.0335, 98.8231) == "https://waze.com/ul?ll=8.0335,98.8231&navigate=yes"


def test_reserve_priority_own_link_wins():
    assert reserve_link(fav("https://line.me/R/ti/p/@roma"), DETAILS, True) == ("https://line.me/R/ti/p/@roma", "own")


def test_reserve_uses_website_when_reservable():
    assert reserve_link(fav(), DETAILS, True) == ("https://roma.example", "website")


def test_reserve_falls_back_to_call_then_maps():
    assert reserve_link(fav(), DETAILS, False) == ("tel:+6675123456", "call")
    assert reserve_link(fav(), {"googleMapsUri": "https://maps.google.com/?cid=1"}, None) == ("https://maps.google.com/?cid=1", "maps")
    assert reserve_link(fav(), {}, None) == ("https://www.google.com/maps/place/?q=place_id:ChIJ_roma", "maps")


def test_call_link():
    assert call_link(DETAILS) == "tel:+6675123456"
    assert call_link({}) is None
