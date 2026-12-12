"""Open/closed binary sensors."""
from __future__ import annotations

from homeassistant.components.binary_sensor import BinarySensorEntity
from homeassistant.core import HomeAssistant

from .entity import FavouriteEntity, track_favourites


async def async_setup_entry(hass: HomeAssistant, entry, async_add_entities) -> None:
    coordinator = entry.runtime_data.coordinator
    track_favourites(hass, entry, coordinator, async_add_entities, lambda f: [OpenSensor(coordinator, f)])


class OpenSensor(FavouriteEntity, BinarySensorEntity):
    _suffix = "open"
    _platform = "binary_sensor"

    @property
    def is_on(self) -> bool | None:
        snap = self.coordinator.data.hours.get(self.place_id)
        return None if snap is None else snap.is_open
