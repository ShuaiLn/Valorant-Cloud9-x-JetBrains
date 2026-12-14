"""Focused checks use small synthetic coordinates and the supplied public-price seed."""

import pytest

from backend.calibration import Basis, fit
from benchmarks.phase5_evidence import summarize
from benchmarks.phase5_spatial import evaluate, hypotheses
from scripts.price_catalog import SEED, TARGET, patch_key, projection, render, tables


def test_tables_reproduce_browser_catalog_and_reject_changed_range():
    seed = tables(SEED)
    assert render(projection(seed)) == TARGET.read_text(encoding="utf8")
    seed["price_interval"][0]["valid_to_key_exclusive"] -= 1
    with pytest.raises(ValueError):
        projection(seed)


def test_bad_price_and_ability_history():
    seed = tables(SEED)
    next(e for e in seed["price_event"] if e["item_id"] == "yoru__fakeout")["new_price"] = 0
    with pytest.raises(ValueError):
        projection(seed)
    for invalid in ("", "6.02b", "6.2.0", "06.01", "6.002"):
        with pytest.raises(ValueError):
            patch_key(invalid)


def test_transforms_require_independent_holdouts():
    b = Basis("source", "map", "version", "patch", "floor")
    controls = [((0, 0), (0, 0)), ((2, 0), (1, 0)), ((0, 2), (0, 1))]
    for holdout in ([], [((0, 0), (0, 0))], [((1, 1), (0.6, 0.5))]):
        with pytest.raises(ValueError):
            fit(b, controls, holdout)
    with pytest.raises(ValueError):
        fit(b, controls, [((1, 1), (0.5, 0.5))], orientation=-1)
    t = fit(b, controls, [((1, 1), (0.5, 0.5))])
    assert t.project((1, 1), Basis("source", "map", "version", "later", "floor")) is None
    assert t.project((3, 0), b) is None


def test_unpaired_spawn_and_plant_diagnostics_never_grant_overlay():
    record = {
        "xMultiplier": 0.01,
        "yMultiplier": -0.01,
        "xScalarToAdd": 0.5,
        "yScalarToAdd": 0.5,
        "uuid": "sample",
        "displayName": "test",
        "callouts": [
            {"location": {"x": x, "y": y}, "regionName": label}
            for x, y, label in [
                (1, 2, "A Site"),
                (2, 1, "a"),
                (3, 4, "b"),
                (5, 6, "Attacker Side Spawn"),
                (4, 3, "c"),
                (3, 0, "d"),
            ]
        ],
    }
    options = list(hypotheses((1, 2), record))
    assert len(set(options)) == 8 and options[0] == (0.52, 0.49)
    r = evaluate("1.03.0", record, "1.02", [("s", [("attacker", [5, 6])], [[1, 2]])])
    assert not r["overlay"] and r["independentPairedError"] is None and not r["samePatch"]
    assert r["spawnMedian"] == pytest.approx(0) and r["nearestSiteMedian"] == pytest.approx(0)


def test_missing_boundary_and_unknown_patch_never_supply_nonuse():
    maps = {"g": ({"map": "m", "patch": "1.01"}, [])}
    part = {
        "data": {"g": {"rounds": {"1": {"start": []}}, "patch": ["1.01"]}},
        "meta": {"extra": 1, "anomalies": {}},
    }
    c, anchors, items = summarize({"s": part}, {"s": maps})
    assert c["boundaryGaps"] == 1 and c["liveCasts"] == 0 and not anchors and not items
    part["data"]["g"]["patch"] = ["1.02"]
    assert summarize({"s": part}, {"s": maps})[0]["unconfirmedPatch"] == 1
