"""Tests for the API budget guard."""
from __future__ import annotations

from custom_components.dine_out_planner.budget import BudgetGuard, Priority, SkuClass


async def make(hass, limit=900):
    guard = BudgetGuard(hass, {sku: limit for sku in SkuClass})
    await guard.load()
    return guard


async def test_allows_under_limit(hass):
    guard = await make(hass)
    assert guard.allow(SkuClass.DETAILS, Priority.NORMAL)


async def test_blocks_normal_at_100pct(hass):
    guard = await make(hass, limit=3)
    for _ in range(3):
        await guard.record(SkuClass.SEARCH)
    assert not guard.allow(SkuClass.SEARCH, Priority.NORMAL)
    assert guard.allow(SkuClass.DETAILS, Priority.NORMAL)


async def test_critical_allowed_until_hard_limit(hass):
    guard = await make(hass, limit=900)
    await guard.record(SkuClass.ROUTES, 989)
    assert guard.allow(SkuClass.ROUTES, Priority.CRITICAL)
    await guard.record(SkuClass.ROUTES, 1)
    assert not guard.allow(SkuClass.ROUTES, Priority.CRITICAL)


async def test_warn_flag_at_80pct(hass):
    guard = await make(hass, limit=10)
    await guard.record(SkuClass.PHOTO, 8)
    usage = guard.usage()
    assert usage["photo"]["warn"] is True
    assert usage["photo"]["pct"] == 80
    assert usage["search"]["warn"] is False


async def test_month_rollover_resets(hass, freezer):
    freezer.move_to("2026-12-31 12:00:00+00:00")
    guard = await make(hass, limit=5)
    await guard.record(SkuClass.SEARCH, 5)
    assert not guard.allow(SkuClass.SEARCH, Priority.NORMAL)
    freezer.move_to("2027-01-01 12:00:00+00:00")
    assert guard.allow(SkuClass.SEARCH, Priority.NORMAL)
    assert guard.usage()["search"]["count"] == 0


async def test_matrix_counts_elements(hass):
    guard = await make(hass, limit=10)
    assert guard.allow(SkuClass.MATRIX, Priority.NORMAL, units=10)
    assert not guard.allow(SkuClass.MATRIX, Priority.NORMAL, units=11)


async def test_counts_persist_across_instances(hass):
    guard = await make(hass)
    await guard.record(SkuClass.DETAILS, 7)
    await guard.async_save()
    again = await make(hass)
    assert again.usage()["details"]["count"] == 7
