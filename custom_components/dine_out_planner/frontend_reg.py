"""Serve the bundled card and load it in the frontend."""
from __future__ import annotations

import json
from pathlib import Path

from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant

from .const import DOMAIN

FRONTEND_DIR = Path(__file__).parent / "frontend"
CARD_FILE = "dine-out-planner-card.js"
CARD_URL = f"/{DOMAIN}/{CARD_FILE}"
_FLAG = f"{DOMAIN}_frontend"


def _version() -> str:
    return json.loads((Path(__file__).parent / "manifest.json").read_text())["version"]


async def async_register_frontend(hass: HomeAssistant) -> None:
    """Register the static path and the module URL exactly once."""
    if hass.data.get(_FLAG):
        return
    await hass.http.async_register_static_paths(
        [
            StaticPathConfig(CARD_URL, str(FRONTEND_DIR / CARD_FILE), cache_headers=False),
            StaticPathConfig(f"/{DOMAIN}/icons", str(FRONTEND_DIR / "icons"), cache_headers=True),
        ]
    )
    if "frontend" in hass.config.components:
        from homeassistant.components.frontend import add_extra_js_url

        version = await hass.async_add_executor_job(_version)
        add_extra_js_url(hass, f"{CARD_URL}?v={version}")
    hass.data[_FLAG] = 1
