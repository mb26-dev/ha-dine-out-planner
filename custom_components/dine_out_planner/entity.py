"""Shared entity helpers."""
from __future__ import annotations

from collections.abc import Callable

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.update_coordinator import CoordinatorEntity
from homeassistant.util import slugify

from .const import DOMAIN
from .coordinator import DineOutCoordinator
from .favourites import Favourite


class FavouriteEntity(CoordinatorEntity[DineOutCoordinator]):
    """Entity bound to one favourite restaurant."""

    _attr_has_entity_name = True
    _suffix = ""
    _platform = ""

    def __init__(self, coordinator: DineOutCoordinator, fav: Favourite) -> None:
        super().__init__(coordinator)
        self.fav = fav
        self.place_id = fav.place_id
        self._attr_unique_id = f"{fav.place_id}_{self._suffix}"
        self.entity_id = f"{self._platform}.dop_{slugify(fav.name)}_{self._suffix}"
        self._attr_translation_key = self._suffix
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, fav.place_id)},
            name=fav.name,
            manufacturer="Dine Out Planner",
            model=fav.cuisine.title(),
            entry_type=DeviceEntryType.SERVICE,
        )

    @property
    def available(self) -> bool:
        return super().available and self.place_id in self.coordinator.data.details


def track_favourites(
    hass: HomeAssistant, entry, coordinator: DineOutCoordinator, add_entities, factory: Callable[[Favourite], list]
) -> None:
    """Add entities for current and future favourites; drop devices of removed ones."""
    known: set[str] = set()

    @callback
    def _sync() -> None:
        ids = {f.place_id for f in coordinator.runtime.store.favourites}
        new = [f for f in coordinator.runtime.store.favourites if f.place_id not in known]
        if new:
            known.update(f.place_id for f in new)
            add_entities([e for f in new for e in factory(f)])
        devreg = dr.async_get(hass)
        for pid in list(known - ids):
            known.discard(pid)
            dev = devreg.async_get_device(identifiers={(DOMAIN, pid)})
            if dev:
                devreg.async_update_device(dev.id, remove_config_entry_id=entry.entry_id)

    _sync()
    coordinator.runtime.store.add_listener(_sync)
