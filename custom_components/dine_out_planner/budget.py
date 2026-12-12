"""Monthly API budget guard for Google Maps Platform calls."""
from __future__ import annotations

import calendar
from enum import StrEnum

from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .const import BUDGET_HARD_FACTOR, BUDGET_WARN, DOMAIN


class SkuClass(StrEnum):
    SEARCH = "search"
    DETAILS = "details"
    DETAILS_ATMOSPHERE = "details_atmosphere"
    PHOTO = "photo"
    ROUTES = "routes"
    MATRIX = "matrix"


class Priority(StrEnum):
    CRITICAL = "critical"
    NORMAL = "normal"


class BudgetExceeded(Exception):
    """Raised when a call would exceed the configured budget."""

    def __init__(self, sku: SkuClass) -> None:
        super().__init__(f"API budget exhausted for {sku}")
        self.sku = sku


class BudgetGuard:
    """Counts billable calls per SKU class and calendar month."""

    def __init__(self, hass: HomeAssistant, limits: dict) -> None:
        self._store: Store = Store(hass, 1, f"{DOMAIN}.budget")
        self._limits = {SkuClass(k): int(v) for k, v in limits.items()}
        self._month = self._month_key()
        self._counts: dict[SkuClass, int] = {}

    @staticmethod
    def _month_key() -> str:
        return dt_util.now().strftime("%Y-%m")

    async def load(self) -> None:
        data = await self._store.async_load() or {}
        if data.get("month") == self._month:
            self._counts = {SkuClass(k): int(v) for k, v in data.get("counts", {}).items()}

    async def async_save(self) -> None:
        await self._store.async_save({"month": self._month, "counts": {str(k): v for k, v in self._counts.items()}})

    def _roll(self) -> None:
        key = self._month_key()
        if key != self._month:
            self._month = key
            self._counts = {}

    def set_limits(self, limits: dict) -> None:
        self._limits.update({SkuClass(k): int(v) for k, v in limits.items()})

    def allow(self, sku: SkuClass, priority: Priority, units: int = 1) -> bool:
        self._roll()
        limit = self._limits.get(sku)
        if limit is None:
            return True
        if priority == Priority.CRITICAL:
            limit = int(limit * BUDGET_HARD_FACTOR)
        return self._counts.get(sku, 0) + units <= limit

    def paced_allow(self, sku: SkuClass, units: int = 1) -> bool:
        """Spread a monthly limit evenly: by the end of day N, at most N/days of it may be used."""
        self._roll()
        limit = self._limits.get(sku)
        if limit is None:
            return True
        now = dt_util.now()
        days = calendar.monthrange(now.year, now.month)[1]
        share = limit * now.day / days
        return self._counts.get(sku, 0) + units <= share

    async def record(self, sku: SkuClass, units: int = 1) -> None:
        self._roll()
        self._counts[sku] = self._counts.get(sku, 0) + units
        self._store.async_delay_save(
            lambda: {"month": self._month, "counts": {str(k): v for k, v in self._counts.items()}}, 5
        )

    def usage(self) -> dict[str, dict]:
        self._roll()
        out = {}
        for sku in SkuClass:
            limit = self._limits.get(sku, 0)
            count = self._counts.get(sku, 0)
            pct = round(count * 100 / limit) if limit else 0
            out[str(sku)] = {"count": count, "limit": limit, "pct": pct, "warn": limit > 0 and count >= limit * BUDGET_WARN}
        return out

    def max_pct(self) -> int:
        return max((v["pct"] for v in self.usage().values()), default=0)
