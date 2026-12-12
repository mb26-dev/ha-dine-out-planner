"""Push notification texts in the languages the card supports."""
from __future__ import annotations

from datetime import datetime

from homeassistant.core import HomeAssistant

_TEXTS: dict[str, dict[str, str]] = {
    "en": {
        "problem_title": "Dinner plan check",
        "problem_closed": "{name} looks closed at {when}.",
        "problem_closes": "{name} closes at {t}, shortly after you arrive ({when}).",
        "open_instead": " Open instead: {names}.",
        "traffic_title": "Traffic: leave now for {name}",
        "traffic_body": "Drive is now ~{m} min (+{d} traffic). Leave by {t}.",
        "leave_title": "Leave in {n} min for {name}",
        "drive": "Drive ~{m} min. ",
        "drive_delay": "Drive ~{m} min (+{d} traffic). ",
        "leave_by": "Leave by {t}.",
        "now": "now",
        "navigate": "Navigate",
    },
    "de": {
        "problem_title": "Check eurer Essensplanung",
        "problem_closed": "{name} hat am {when} anscheinend geschlossen.",
        "problem_closes": "{name} schließt um {t}, kurz nach eurer Ankunft ({when}).",
        "open_instead": " Stattdessen offen: {names}.",
        "traffic_title": "Verkehr: jetzt losfahren zu {name}",
        "traffic_body": "Fahrt jetzt ca. {m} Min. (+{d} Verkehr). Los um {t}.",
        "leave_title": "In {n} Min. losfahren zu {name}",
        "drive": "Fahrt ca. {m} Min. ",
        "drive_delay": "Fahrt ca. {m} Min. (+{d} Verkehr). ",
        "leave_by": "Los um {t}.",
        "now": "jetzt",
        "navigate": "Navigieren",
    },
    "es": {
        "problem_title": "Revisión del plan de cena",
        "problem_closed": "{name} parece cerrado el {when}.",
        "problem_closes": "{name} cierra a las {t}, poco después de que lleguéis ({when}).",
        "open_instead": " Abiertos en su lugar: {names}.",
        "traffic_title": "Tráfico: salid ya hacia {name}",
        "traffic_body": "El trayecto es ahora de ~{m} min (+{d} de tráfico). Salid a las {t}.",
        "leave_title": "Salid en {n} min hacia {name}",
        "drive": "Trayecto ~{m} min. ",
        "drive_delay": "Trayecto ~{m} min (+{d} de tráfico). ",
        "leave_by": "Salid a las {t}.",
        "now": "ya",
        "navigate": "Ir",
    },
    "fr": {
        "problem_title": "Vérification du dîner prévu",
        "problem_closed": "{name} semble fermé {when}.",
        "problem_closes": "{name} ferme à {t}, peu après votre arrivée ({when}).",
        "open_instead": " Ouverts à la place : {names}.",
        "traffic_title": "Trafic : partez maintenant pour {name}",
        "traffic_body": "Trajet maintenant ~{m} min (+{d} de trafic). Départ à {t}.",
        "leave_title": "Départ dans {n} min pour {name}",
        "drive": "Trajet ~{m} min. ",
        "drive_delay": "Trajet ~{m} min (+{d} de trafic). ",
        "leave_by": "Départ à {t}.",
        "now": "maintenant",
        "navigate": "Itinéraire",
    },
    "zh": {
        "problem_title": "用餐计划检查",
        "problem_closed": "{name} 在 {when} 似乎不营业。",
        "problem_closes": "{name} {t} 打烊，你们到达后不久（{when}）。",
        "open_instead": " 营业中的备选：{names}。",
        "traffic_title": "路况：现在出发去 {name}",
        "traffic_body": "现在车程约 {m} 分钟（拥堵 +{d}）。{t} 出发。",
        "leave_title": "{n} 分钟后出发去 {name}",
        "drive": "车程约 {m} 分钟。",
        "drive_delay": "车程约 {m} 分钟（拥堵 +{d}）。",
        "leave_by": "{t} 出发。",
        "now": "现在",
        "navigate": "导航",
    },
    "th": {
        "problem_title": "ตรวจแผนมื้อนอกบ้าน",
        "problem_closed": "{name} ดูเหมือนจะปิดเวลา {when}",
        "problem_closes": "{name} ปิด {t} ไม่นานหลังคุณไปถึง ({when})",
        "open_instead": " ร้านที่เปิดแทน: {names}",
        "traffic_title": "รถติด: ออกเดินทางไป {name} ตอนนี้",
        "traffic_body": "ตอนนี้ใช้เวลาขับรถประมาณ {m} นาที (รถติด +{d}) ออกเดินทาง {t}",
        "leave_title": "อีก {n} นาทีออกเดินทางไป {name}",
        "drive": "ขับรถประมาณ {m} นาที ",
        "drive_delay": "ขับรถประมาณ {m} นาที (รถติด +{d}) ",
        "leave_by": "ออกเดินทาง {t}",
        "now": "ตอนนี้",
        "navigate": "นำทาง",
    },
}

_WEEKDAYS = {
    "en": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    "de": ["Mo.", "Di.", "Mi.", "Do.", "Fr.", "Sa.", "So."],
    "es": ["lun", "mar", "mié", "jue", "vie", "sáb", "dom"],
    "fr": ["lun.", "mar.", "mer.", "jeu.", "ven.", "sam.", "dim."],
    "zh": ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
    "th": ["จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส.", "อา."],
}

LANGS = tuple(_TEXTS)


def lang_of(hass: HomeAssistant) -> str:
    """Base language of the Home Assistant instance, English when there is no translation."""
    code = (getattr(hass.config, "language", None) or "en").lower().replace("_", "-")
    base = code.split("-")[0]
    return base if base in _TEXTS else "en"


def msg(hass: HomeAssistant, key: str, **kw: object) -> str:
    lang = lang_of(hass)
    text = _TEXTS[lang].get(key) or _TEXTS["en"][key]
    return text.format(**kw)


def when(hass: HomeAssistant, local: datetime) -> str:
    """Weekday and time, e.g. 'Sat 19:00' or 'Sa. 19:00'."""
    return f"{_WEEKDAYS[lang_of(hass)][local.weekday()]} {local.strftime('%H:%M')}"
