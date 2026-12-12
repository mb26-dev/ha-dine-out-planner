"""Cuisine tags, Places types and search synonyms."""
from __future__ import annotations

import re
from dataclasses import dataclass, field


@dataclass(frozen=True)
class CuisineDef:
    tag: str
    label: str
    place_types: list[str]
    icon: str
    synonyms: list[str] = field(default_factory=list)


_DEFS = [
    CuisineDef("italian", "Italian", ["italian_restaurant"], "italian", ["pasta", "trattoria", "osteria", "ristorante"]),
    CuisineDef("pizza", "Pizza", ["pizza_restaurant"], "pizza", ["pizzeria"]),
    CuisineDef("thai", "Thai", ["thai_restaurant"], "thai", ["som tam", "pad thai", "isaan", "isan"]),
    CuisineDef("japanese", "Japanese", ["japanese_restaurant", "ramen_restaurant"], "japanese", ["ramen", "izakaya", "udon"]),
    CuisineDef("sushi", "Sushi", ["sushi_restaurant"], "sushi", ["sashimi"]),
    CuisineDef("chinese", "Chinese", ["chinese_restaurant"], "chinese", ["dim sum", "dumpling"]),
    CuisineDef("indian", "Indian", ["indian_restaurant"], "indian", ["curry", "tandoori", "biryani"]),
    CuisineDef("mexican", "Mexican", ["mexican_restaurant"], "mexican", ["taco", "tacos", "burrito"]),
    CuisineDef("spanish", "Spanish", ["spanish_restaurant"], "spanish", ["tapas", "paella"]),
    CuisineDef("french", "French", ["french_restaurant"], "french", ["bistro", "brasserie"]),
    CuisineDef("korean", "Korean", ["korean_restaurant"], "korean", ["bbq korean", "bibimbap"]),
    CuisineDef("vietnamese", "Vietnamese", ["vietnamese_restaurant"], "vietnamese", ["pho", "banh mi"]),
    CuisineDef("seafood", "Seafood", ["seafood_restaurant"], "seafood", ["fish", "crab", "lobster", "prawn"]),
    CuisineDef("steak", "Steak", ["steak_house"], "steak", ["steakhouse", "grill"]),
    CuisineDef("burger", "Burger", ["hamburger_restaurant"], "burger", ["burgers", "hamburger"]),
    CuisineDef("vegetarian", "Vegetarian", ["vegetarian_restaurant", "vegan_restaurant"], "vegetarian", ["vegan", "veggie"]),
    CuisineDef("cafe", "Café", ["cafe", "coffee_shop"], "cafe", ["coffee", "café", "breakfast"]),
    CuisineDef("bakery", "Bakery", ["bakery"], "bakery", ["cake", "bread", "pastry"]),
    CuisineDef("bar", "Bar", ["bar", "pub", "wine_bar"], "bar", ["pub", "cocktail", "beer", "wine"]),
    CuisineDef("restaurant", "Restaurant", ["restaurant"], "restaurant", []),
]

CUISINES: dict[str, CuisineDef] = {d.tag: d for d in _DEFS}


def _words(text: str) -> str:
    return " " + re.sub(r"[^\w\s]", " ", text.lower()) + " "


def match_query(q: str) -> CuisineDef | None:
    """Return the cuisine a free-text query refers to, if any."""
    text = _words(q)
    for d in _DEFS:
        if d.tag == "restaurant":
            continue
        for term in [d.tag, d.label.lower(), *d.synonyms]:
            if f" {term.lower()} " in text:
                return d
    return None


def from_place_types(types: list[str]) -> str:
    """Pick the cuisine tag for a list of Places types."""
    for t in types or []:
        for d in _DEFS:
            if d.tag != "restaurant" and t in d.place_types:
                return d.tag
    return "restaurant"


def as_list() -> list[dict]:
    return [{"tag": d.tag, "label": d.label, "icon": d.icon} for d in _DEFS]
