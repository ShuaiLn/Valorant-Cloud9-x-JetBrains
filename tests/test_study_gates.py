"""Phase 7A and 7F acceptance plus protected model and simulation regression."""

from itertools import product

import numpy as np
import orjson
import pytest

from analytics.conditional import conditional
from analytics.continuations import casts, placement_modes
from analytics.coverage_study import describe, outcome
from backend.forecast import gates
from backend.simulation import readiness
from benchmarks.feasibility import feasibility, task_rights
from benchmarks.life_motion import errors, lanes
from benchmarks.sequence_order import adjust, contexts
from tests.test_lab import snap


def test_scope_thinning_and_denial(monkeypatch):
    q = dict(
        series="q",
        team="A",
        layout="layout",
        patch="11",
        map="Practice",
        side="attack",
        lineup="five",
        player="P",
        role="role",
        cut=100,
    )
    rows = [
        dict(
            q,
            series=str(i),
            available=10,
            end=8,
            round=1,
            target=i % 2,
            permitted=True,
            team="A" if i < 4 else "B",
        )
        for i in range(8)
    ]

    def predict(pool):
        return conditional(pool, q, [0, 1], ["side"], 5, k=5, player=True)

    assert predict(rows)["counts"] == [8, 4, 4]
    assert predict(rows[3:])["counts"] == [5, 1, 1]
    assert predict(rows[4:])["levels"] == ["reference"]
    assert not predict([dict(r, permitted=False) for r in rows])
    assert not predict([dict(r, available=100) for r in rows])
    assert not gates(
        199, 5000, dict(ece=0.01), [], leak_free=True, reviewed=True, domain=True, calibrated=True
    )
    monkeypatch.setenv("GRID_DISABLED", "1")
    assert all("Training deny" in r for r in task_rights(817).values())
    with pytest.raises(PermissionError):
        describe({})


def test_independent_landing_and_permission_gates():
    assert feasibility(300, 5000, "allow", True, True, lower=(200, 1000)) == ["Sample candidate only"]
    assert feasibility(300, 5000, "allow", False, True) == ["No verified landing"]
    assert feasibility(300, 5000, "deny", True, True) == ["Training deny"]
    assert "Infeasible in scope" in feasibility(807, 807, "allow", True)


def test_conflicting_series_rejected():
    games = [
        dict(
            game_id=str(i),
            team1_id="A",
            team2_id="B",
            winner_team_id="A",
            team1_score="1",
            team2_score="0",
            started_at=f"2025-01-0{i}T00:00:00Z",
        )
        for i in (1, 2)
    ]
    observed = dict(
        winner="A",
        maps={
            str(i): dict(
                verified=True, winner="A", rounds=[[1, "A", 1735689600000 + 86400000 * (i - 1) + 1]]
            )
            for i in (1, 2)
        },
    )
    assert outcome(games, observed)["winner"] == "A"
    assert not outcome(games, dict(observed, winner="B"))
    observed["maps"]["2"]["rounds"][0][2] = 1
    assert not outcome(games, observed)


def test_placement_never_imputed():
    domain = dict(map="Practice", layout="v", floor="main", patch="11")
    prefix = dict(
        domain,
        followup=True,
        remaining=10,
        calibrated=True,
        registeredRegions={"A"},
        inventory={(0, "Call"): 1},
    )
    e = dict(
        slot=0, ability="Call", alive=True, verified=True, ready=True, castId="c", elapsed=1, landing="A"
    )
    stage = dict(
        domain,
        castId="c",
        slot=0,
        ability="Call",
        verified=True,
        ambiguous=False,
        eventId="l",
        region="A",
        elapsed=3,
        kind="landing",
    )

    def first(stage):
        return casts(prefix, [dict(e, placement=stage)], 5)

    for bad in (
        None,
        dict(stage, ambiguous=True),
        dict(stage, elapsed=6),
        dict(stage, kind="origin"),
        dict(stage, patch="10"),
        dict(stage, eventId="c"),
        dict(stage, region="unregistered"),
    ):
        assert first(bad)[0][4] is None
    out = placement_modes(
        dict(series=1, support=4, modes=[(first(stage), 0.5), (first(None), 0.25), ((), 0.25)])
    )
    assert out["regions"] == {"A": 0.5} and out["unknown"] == out["noUse"] == 0.25 and not out["release"]


def test_reservation_curve_matches_exhaustive_joint_schedule():
    s = snap()
    s.update(
        cue=[1, 4],
        reservations=[dict(slot=i + 1, ability="example", delay=i, jitter=2) for i in range(2)],
    )
    a = readiness(s, 8)
    all_times = [t + max(u, v + 1) for t, u, v in product(range(1, 5), range(3), range(3))]
    assert a["curve"] == [sum(t <= d for t in all_times) / len(all_times) for d in range(9)]
    assert (a["earliest"], a["certain"]) == (2, 7)
    s["reservations"][1]["slot"] = 1
    b = readiness(s, 8)
    assert not any(b["curve"]) and b["conflicts"][0]["short"] == 1
    assert readiness(snap(), 4) is None


def test_life_separation_and_endpoints():
    def frame(t, boundary=None, **changes):
        raw = orjson.dumps([["p", "a", None, dict(position=dict(x=t, y=0), **changes)]])
        return [1, t * 1000000, 1, 0, "id", "", 1, "event", False, boundary, False, None, raw]

    frames = [
        frame(0, alive=True),
        frame(500),
        frame(1500),
        frame(1700, alive=False),
        frame(2200),
        frame(2400, alive=True),
        frame(2600, "gap"),
    ]
    paths = list(lanes(frames))
    assert list(map(len, paths)) == [3, 1]
    assert errors(paths[0], 1, 1)[1] == 0
    assert errors(paths[0], 3, 1) is None


def test_order_prefix_invariance():
    seq = [["g", 1, "p", "a", [[1, "A"], [2, "B"], [3, "C"]]]]
    a, w = contexts(seq, ["A", "B", "C"])
    seq[0][-1][-1] = [3, "A"]
    b, _ = contexts(seq, ["A", "B", "C"])
    assert np.array_equal(a, b) and len(w) == 1
    p = adjust(np.full((2, 4), 0.25), a, 0.25, 0.5)
    assert np.allclose(p.sum(axis=1), 1) and (p > 0).all()
