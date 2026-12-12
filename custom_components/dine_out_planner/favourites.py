"""Favourite restaurants store.

Only the Google place ID and user-provided data are persisted.
"""
from __future__ import annotations

import re
from dataclasses import asdict, dataclass, fields

from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store

from .budget import Priority
from .const import DOMAIN
from .cuisine import from_place_types


@dataclass
class Favourite:
    place_id: str
    name: str
    cuisine: str
    own_link: str | None
    note: str | None
    order: int


_FIELDS = {f.name for f in fields(Favourite)}
LINK_RE = re.compile(r"^(https?://|tel:|line://)", re.I)


def valid_link(value: str | None) -> bool:
    return not value or bool(LINK_RE.match(value.strip()))


class FavouriteStore:
    """Persistent list of favourites."""

    def __init__(self, hass: HomeAssistant) -> None:
        self._store: Store = Store(hass, 1, f"{DOMAIN}.favourites")
        self.favourites: list[Favourite] = []
        self._listeners: list = []

    def add_listener(self, cb) -> None:
        self._listeners.append(cb)

    def _data(self) -> dict:
        return {"favourites": [{k: v for k, v in asdict(f).items() if k in _FIELDS} for f in self.favourites]}

    async def load(self) -> list[Favourite]:
        data = await self._store.async_load() or {}
        self.favourites = [Favourite(**{k: v for k, v in f.items() if k in _FIELDS}) for f in data.get("favourites", [])]
        self.favourites.sort(key=lambda f: f.order)
        return self.favourites

    async def async_save(self) -> None:
        await self._store.async_save(self._data())

    def _changed(self) -> None:
        for i, f in enumerate(self.favourites):
            f.order = i
        self._store.async_delay_save(self._data, 1)
        for cb in self._listeners:
            cb()

    def get(self, place_id: str) -> Favourite | None:
        return next((f for f in self.favourites if f.place_id == place_id), None)

    async def add(self, fav: Favourite) -> bool:
        if self.get(fav.place_id):
            return False
        fav.order = len(self.favourites)
        self.favourites.append(fav)
        self._changed()
        return True

    async def update(self, place_id: str, **changes) -> Favourite | None:
        fav = self.get(place_id)
        if fav is None:
            return None
        if "own_link" in changes and not valid_link(changes["own_link"]):
            raise ValueError("invalid_link")
        for k, v in changes.items():
            if k in _FIELDS and k not in ("place_id", "order"):
                setattr(fav, k, v or None if k in ("own_link", "note") else v)
        self._changed()
        return fav

    async def remove(self, place_id: str) -> bool:
        before = len(self.favourites)
        self.favourites = [f for f in self.favourites if f.place_id != place_id]
        if len(self.favourites) != before:
            self._changed()
            return True
        return False

    async def reorder(self, place_ids: list[str]) -> None:
        rank = {pid: i for i, pid in enumerate(place_ids)}
        self.favourites.sort(key=lambda f: rank.get(f.place_id, len(rank) + f.order))
        self._changed()

    async def import_links(self, urls: list[str], client) -> list[Favourite]:
        """Resolve Google Maps links and add them as favourites."""
        added: list[Favourite] = []
        for url in urls:
            if not url.strip():
                continue
            place_id = await client.resolve_maps_link(url)
            if not place_id or self.get(place_id):
                continue
            details = await client.details(place_id, Priority.CRITICAL)
            fav = Favourite(
                place_id,
                (details.get("displayName") or {}).get("text") or place_id,
                from_place_types(details.get("types") or [details.get("primaryType", "")]),
                None,
                None,
                0,
            )
            if await self.add(fav):
                added.append(fav)
        return added
