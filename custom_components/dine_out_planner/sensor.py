"""Status, travel-time and API-usage sensors."""
from __future__ import annotations

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity, SensorStateClass
from homeassistant.const import UnitOfTime
from homeassistant.core import HomeAssistant
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN
from .entity import FavouriteEntity, track_favourites
from .hours import Status

STATUS_OPTIONS = [str(s) for s in Status]


async def async_setup_entry(hass: HomeAssistant, entry, async_add_entities) -> None:
    coordinator = entry.runtime_data.coordinator
    async_add_entities([ApiUsageSensor(coordinator)])
    track_favourites(
        hass,
        entry,
        coordinator,
        async_add_entities,
        lambda f: [StatusSensor(coordinator, f), TravelTimeSensor(coordinator, f)],
    )
    planner = entry.runtime_data.planner
    if planner is not None:
        async_add_entities(planner.create_entities())


class StatusSensor(FavouriteEntity, SensorEntity):
    _suffix = "status"
    _platform = "sensor"
    _attr_device_class = SensorDeviceClass.ENUM
    _attr_options = STATUS_OPTIONS

    @property
    def native_value(self) -> str | None:
        snap = self.coordinator.data.hours.get(self.place_id)
        return None if snap is None else str(snap.status)

    @property
    def extra_state_attributes(self) -> dict:
        snap = self.coordinator.data.hours.get(self.place_id)
        if snap is None:
            return {}
        return {
            "closes_at": snap.closes_at.isoformat() if snap.closes_at else None,
            "opens_at": snap.opens_at.isoformat() if snap.opens_at else None,
            "today_hours": snap.today_text,
            "special_day": snap.special_day,
        }


class TravelTimeSensor(FavouriteEntity, SensorEntity):
    _suffix = "travel_time"
    _platform = "sensor"
    _attr_device_class = SensorDeviceClass.DURATION
    _attr_native_unit_of_measurement = UnitOfTime.MINUTES

    @property
    def native_value(self) -> int | None:
        r = self.coordinator.data.routes.get(self.place_id)
        return None if r is None else round(r.duration_s / 60)

    @property
    def extra_state_attributes(self) -> dict:
        r = self.coordinator.data.routes.get(self.place_id)
        origin = self.coordinator.data.origin
        if r is None:
            return {"origin_source": origin.source if origin else None}
        return {
            "delay_min": round(r.delay_s / 60),
            "distance_km": round(r.distance_m / 1000, 1),
            "traffic_level": r.traffic_level,
            "origin_source": origin.source if origin else None,
            "updated": r.fetched_at.isoformat(),
        }


class ApiUsageSensor(CoordinatorEntity, SensorEntity):
    _attr_has_entity_name = True
    _attr_translation_key = "api_usage"
    _attr_native_unit_of_measurement = "%"
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_icon = "mdi:cash-check"

    def __init__(self, coordinator) -> None:
        super().__init__(coordinator)
        self._attr_unique_id = f"{DOMAIN}_api_usage"
        self.entity_id = "sensor.dine_out_planner_api_usage"

    @property
    def native_value(self) -> int:
        return self.coordinator.runtime.budget.max_pct()

    @property
    def extra_state_attributes(self) -> dict:
        return self.coordinator.runtime.budget.usage()
