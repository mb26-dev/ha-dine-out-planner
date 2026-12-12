"""Runtime container stored on the config entry."""
from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any

from homeassistant.config_entries import ConfigEntry

from .budget import BudgetGuard
from .favourites import FavouriteStore
from .google_client import GoogleClient


@dataclass
class DineOutRuntime:
    budget: BudgetGuard
    store: FavouriteStore
    client: GoogleClient
    coordinator: Any = None
    planner: Any = None
    extra: dict = field(default_factory=dict)


type DineOutConfigEntry = ConfigEntry[DineOutRuntime]
