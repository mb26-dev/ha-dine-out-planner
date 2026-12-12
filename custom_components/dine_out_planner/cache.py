"""Optional local copy of Google place data so restarts do not refetch it."""
from __future__ import annotations

from datetime import datetime

from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .const import DOMAIN

SAVE_DELAY_S = 10


class DataCache:
    """Persists place details, their fetch time and today's photo links."""

    def __init__(self, hass: HomeAssistant) -> None:
        self._store: Store = Store(hass, 1, f"{DOMAIN}.cache")
        self._pending = None

    async def load(self) -> tuple[dict[str, dict], dict[str, datetime], dict[str, tuple[str, str]]]:
        data = await self._store.async_load() or {}
        details = {k: v for k, v in (data.get("details") or {}).items() if isinstance(v, dict)}
        fetched: dict[str, datetime] = {}
        for pid, iso in (data.get("fetched_at") or {}).items():
            when = dt_util.parse_datetime(str(iso))
            if when is not None:
                fetched[pid] = when
        photos = {pid: (str(v[0]), str(v[1])) for pid, v in (data.get("photos") or {}).items() if isinstance(v, list | tuple) and len(v) == 2}
        return details, fetched, photos

    def schedule_save(self, details: dict, fetched: dict, photos: dict) -> None:
        self._pending = lambda: {
            "details": details,
            "fetched_at": {pid: when.isoformat() for pid, when in fetched.items()},
            "photos": {pid: list(v) for pid, v in photos.items()},
        }
        self._store.async_delay_save(self._pending, SAVE_DELAY_S)

    async def async_flush(self) -> None:
        """Write a pending save now (on unload, so nothing is lost)."""
        if self._pending is not None:
            await self._store.async_save(self._pending())
            self._pending = None

    async def async_remove(self) -> None:
        await self._store.async_remove()
