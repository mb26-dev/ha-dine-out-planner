"""Every shipped language covers the same strings as English, with the same placeholders."""
from __future__ import annotations

import json
import re
from pathlib import Path

import pytest

DIR = Path(__file__).parent.parent / "custom_components" / "dine_out_planner" / "translations"
LANGS = ["de", "es", "fr", "zh-Hans", "th"]


def flat(o, prefix=""):
    if isinstance(o, dict):
        out = {}
        for k, v in o.items():
            out.update(flat(v, f"{prefix}{k}."))
        return out
    return {prefix[:-1]: o}


@pytest.mark.parametrize("lang", LANGS)
def test_translation_matches_english(lang):
    en = flat(json.loads((DIR / "en.json").read_text(encoding="utf-8")))
    other = flat(json.loads((DIR / f"{lang}.json").read_text(encoding="utf-8")))
    assert set(other) == set(en)
    ph = re.compile(r"\{\w+\}")
    for key, text in en.items():
        assert sorted(ph.findall(other[key])) == sorted(ph.findall(text)), key
