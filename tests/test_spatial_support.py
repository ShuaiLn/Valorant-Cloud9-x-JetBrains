"""Local movement and replay share the same causal field semantics."""

import orjson
import pytest

from analytics.movement import density, select
from analytics.profiles import sample_grid
from analytics.replay import build


def event(t, x, kind="point", *, full=False, cut=None, **patch):
    player = {"position": {"x": x, "y": 20}, **patch}
    return [
        1,
        t * 10**6,
        t,
        0,
        str(t),
        "time",
        1000000,
        kind,
        full,
        cut,
        False,
        None,
        orjson.dumps([["a", "left", "attacker", player]]).decode(),
    ]


def test_same_causal_support_in_replay_and_exposure():
    events = [
        event(0, -1, "round-ended-freezetime", alive=True, currentHealth=100),
        event(600, 1, currentHealth=0),
        event(700, 2),
        event(1350, 201, currentHealth=55),
        event(1999, 203),
        event(4500, 1),
        event(5000, 99, "team-won-round"),
    ]
    rows, part = select(events, step_ms=500)
    summary = density([part])
    assert [row["lifeSupport"] for row in rows] == [[2, 0], [3, 3], [4, 3]]
    assert summary["observedSeconds"] == pytest.approx(1.15)
    assert summary["rawCells"][1]["reconstructed"] == pytest.approx(0.65)
    assert part["emptyBins"] == 7
    replay = build(events, None)["events"]
    assert [r["lifeSupport"]["a"][0] for r in replay] == [2, 0, 0, 3, 4, 0, 0]
    # Reconstruction must never overwrite the original field or refresh its stamp.
    assert replay[3]["lanes"]["a"]["alive"][:4] == [True, -1350, "Faded", 0]


def test_no_revival_or_gap_interpolation():
    events = [
        event(0, 0, "round-ended-freezetime", alive=True),
        event(175, 20, alive=False),
        event(225, 25, currentHealth=30),
        event(450, 60, alive=True),
        event(700, 70, currentHealth=-40),
        event(800, 80),
        event(1200, 81, currentHealth=27),
        event(1250, 82, alive=None),
        event(1300, 90),
        event(1600, 110, alive=True),
        event(1650, 120, full=True),
        event(5000, 250, cut="Observation gap"),
        event(5100, 260, "team-won-round"),
    ]
    rows, part = select(events, step_ms=100)
    assert [r["eventId"] for r in rows] == ["0", "450", "1200", "1600"]
    assert density([part])["observedSeconds"] == pytest.approx(0.25)


def test_simultaneous_invalidation_closes_live_support():
    events = [
        event(0, -1, "round-ended-freezetime", alive=True),
        event(0, -1, currentHealth=0),
        event(2000, 4, "team-won-round"),
    ]
    events[1][3:5] = [1, "invalidation"]
    _, part = select(events, step_ms=500)
    assert part["conflicts"] == 1
    assert not part["bins"]


def test_grid_and_phase_separation():
    events = [
        event(-200, 10, "round-started-freezetime", alive=True),
        event(0, -1, "round-ended-freezetime", alive=True),
        event(250, 401, "player-completed-plantBomb", alive=True),
        event(5000, 500, "team-won-round"),
    ]
    for phase, seconds in [(None, 0.75), ("Active", 0.25), ("Post-plant", 0.5), ("Freeze", 0.2)]:
        _, part = select(events, phase=phase, step_ms=500)
        assert density([part])["observedSeconds"] == pytest.approx(seconds)
    rows, part = select(events, step_ms=250)
    for unit in [50, 100, 200, 300, 400, 500]:
        grid = density([part], unit)
        assert grid["rawCells"][0]["x"] == -unit
        actions = sample_grid([dict(row, roundId=1) for row in rows], "xy", "Event XY", unit)
        assert actions["unit"] == unit
        assert min(c["x"] for c in actions["cells"]) == -unit
    with pytest.raises(ValueError):
        density([part], 0)


def test_native_camera_uses_full_round_and_keeps_original_extrema():
    from analytics.replay import build, camera

    points = {(i * 100, i * 100) for i in range(15)} | {(100000000, 5)}
    bounds = [[0, 0], [100000000, 1400]]
    assert camera(points, bounds) == {"fit": [[0, 0], [1400, 1400]], "full": bounds, "outside": 1}
    assert camera(set(), None) is None
    assert camera({(0, 0), (10, 10000)}, [[0, 0], [10, 10000]])["outside"] == 0
    rows = [event(i * 100, i * 100, "sample", alive=True) for i in range(15)]
    rows.append(event(1500, 100000000, "sample", alive=True))
    result = build(rows, None, framing=True)
    assert result["frame"]["outside"] == 1
    assert result["frame"]["full"] == result["bounds"]
    assert result["frame"]["fit"][1][0] == 1400
    assert result["frame"]["insets"] == [[[100, 20], [1400, 20]]]
    assert len(camera({(x, x) for x in range(120)}, [[0, 0], [119, 119]], insets=True)["insets"]) == 8
