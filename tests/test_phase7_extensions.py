from itertools import product

import numpy as np
import pytest

from analytics.rollout import Rollout, evaluate_suffix, recorded
from backend import simulation, tactics
from benchmarks.continuation_review import mirrored
from tests.test_lab import snap


def test_sequence_cut_censoring_and_map_reset():
    frozen = dict(
        vocab=["A", "B"],
        prior=[0.5, 0.49, 0.01],
        transitions=[[0.3, 0.69, 0.01], [0.8, 0.19, 0.01], [0.6, 0.39, 0.01]],
    )
    decoder = Rollout(frozen, 3)

    def game(n, *events, gid="g"):
        return [gid, n, "p", "map", [[10 * n + i, v] if v else None for i, v in enumerate(events)]]

    history = [game(1, "A", "B"), game(2, "A", None, "B"), game(3, "B", "B", "B")]
    a = list(decoder.stream(history + [game(4, "A", "A"), game(5, "A", "B", gid="h")]))
    b = list(decoder.stream(history + [game(4, "A", "B", "A", "B", "B", "A")]))
    assert a[1] is None and a[3][2] == b[3][2] and a[3][-1] == 2 and a[4][-1] == 0
    assert a[3][2][1] == [1]
    assert list(recorded([["g", 1, "p", "map", [[1, "A"], [1, "B"]]]]))[0][1] is None
    with pytest.raises(ValueError):
        list(recorded(history + history))
    with pytest.raises(ValueError):
        list(recorded([game(1, "A"), ["g", 2, "p", "map", [[10, "B"]]]]))
    assert evaluate_suffix(1, [0, 1], [0, 1], 2) == [1, 0, 1, 1, 0]
    assert evaluate_suffix(1, [2], [2], 2) == [0, 1, 0, 0, 0]
    assert evaluate_suffix(1, [1, 0], [1], 2)[1:] == pytest.approx([0.5, 2 / 3, 2 / 3, 1])
    assert evaluate_suffix(1, [], [0], 2) == [0, 1, 0, 0, 1]


def test_order_invariance_cancels_intercept_and_unsigned_map_count():
    model = dict(mean=[0.5] * 8, scale=[1] * 8, coef=[[0.2] * 8], bias=[0.05], temperature=1)
    x = np.array([[1, 2, 0, 0, 0, -1, -5, 3], [0] * 8], float)
    y = x.copy()
    y[:, :7] *= -1
    assert np.allclose(mirrored(model, x), 1 - mirrored(model, y))
    assert mirrored(model, x)[1] == pytest.approx(0.5)
    with pytest.raises(ValueError):
        mirrored(model, x[:, :7])


def test_tactical_boundaries_and_ambiguity():
    def entry(i, site="A", **kwargs):
        return dict(
            verified=True,
            actor=i,
            kind="cross",
            alive=True,
            time=5,
            site=site,
            attacking=True,
            edge=str(i),
            contested=True,
            **kwargs,
        )

    group = [entry(1, opposing="2"), entry(2), entry(3)]

    def classify(rows):
        return tactics.classify(rows, True, True)

    assert "pincer" not in classify(group)["tags"]
    assert "pincer" in classify([dict(e, region="site") for e in group])["tags"]
    both = classify(group + [entry(i, "B") for i in (4, 5, 6)])
    assert both["primary"] == "ambiguous" and both["candidates"] == ["A", "B"] and both["timing"] is None
    for replacement in (
        {"ambiguous": True},
        {"alive": False},
        {"verified": False},
        {"time": float("nan")},
        {"edge": None},
    ):
        x = classify(group[:2] + [dict(group[-1], **replacement)])
        assert x["primary"] == "unknown" and "execute" not in x["tags"]
    assert classify(group + [entry(3, "B")])["primary"] == "unknown"
    cut = classify(group[:2] + [dict(entry(3), time=6, gap=True)])
    assert cut["primary"] == "unknown" and not cut["tags"]
    path = [
        dict(entry(1), time=i, region=str(i), life=1, continuous=True, kind="move") for i in (1, 2, 3)
    ]
    assert classify(path)["changes"]
    assert not classify([path[0], dict(path[1], verified=False), path[2]])["changes"]


def test_review_disagreement_masks_and_no_self_review():
    def record(sample, a, b, rank):
        first = dict(
            sample=sample,
            vocabulary="v",
            cut=30,
            blinded=True,
            reviewer="a",
            site=a,
            tags={"split": True, "hold": False},
        )
        other = dict(first, reviewer="b", site=b, tags={"split": True, "hold": True})
        return dict(
            sample=sample,
            reviews=[first, other],
            ranked=rank,
            tags={"split": True},
            vocabulary="v",
            cut=30,
        )

    q = record("x", "A", "A", ["B", "A"])
    out = tactics.reviewed_labels([q, record("y", "B", "B", []), record("z", "A", "B", ["A"])])
    assert len(out["disagreements"]) == 4 and out["unscoredTags"] == 3 and not out["release"]
    assert out["overlap"]["micro"]["f1"] == 1 and out["exclusive"]["abstained"] == 1
    assert out["exclusive"]["top3"] == 0.5 and out["exclusive"]["top1"] == 0
    with pytest.raises(ValueError):
        tactics.reviewed_labels([q, q])
    for changes in (dict(reviewer="a"), dict(blinded=False), dict(cut=31), dict(vocabulary="q")):
        with pytest.raises(ValueError):
            tactics.reviewed_labels(
                [dict(q, reviews=[q["reviews"][0], dict(q["reviews"][1], **changes)])]
            )


def test_unverified_clock_cannot_retrieve():
    q = dict(
        series="a",
        cut=100,
        stamp=100,
        remaining=20,
        layout="l",
        patch="p",
        team="a",
        opponent="b",
        map="m",
        rules="r",
        side="attack",
        phase="active",
        spike="dropped",
    )
    c = dict(q, series="c", cut=40, end=60, available=80, stamp=40, game="map", round=1, permitted=True)
    assert tactics.search(q, [c], 3)["series"] == 1
    for key, value in [
        ("cut", float("nan")),
        ("stamp", 101),
        ("remaining", float("inf")),
        ("team", "b"),
    ]:
        assert not tactics.search({**q, key: value}, [c], 3)["examples"]
        assert not tactics.search(q, [{**c, key: value}], 3)["examples"]
    assert not tactics.search(q, [dict(c, permitted="true")], 3)["examples"]
    manual = {k: v for k, v in q.items() if k != "stamp"}
    assert tactics.search(manual, [c], 3)["series"] == 1
    assert not tactics.search(manual, [{k: v for k, v in c.items() if k != "stamp"}], 3)["examples"]


@pytest.mark.parametrize("deadline", [1, 3, 5, 9, 20])
def test_exact_shared_cue_spread_and_conditional_offsets(deadline):
    tasks = [
        dict(slot=i + 1, ability="example", delay=d, jitter=j)
        for i, (d, j) in enumerate([(1, 2), (0, 2), (2, 1)])
    ]
    state = dict(snap(), cue=[1, 4], reservations=tasks)
    result = simulation.readiness(state, deadline)
    draws = list(product(range(1, 5), range(3), range(3), range(2)))

    def times(draw):
        return [draw[0] + d["delay"] + t for d, t in zip(tasks, draw[1:], strict=True)]

    for t in range(deadline + 1):
        ready = [times(d) for d in draws if max(times(d)) <= t]
        tight = [r for r in ready if max(r) - min(r) <= 1]
        assert result["curve"][t] == len(ready) / len(draws)
        assert result["coordinated"][t] == len(tight) / len(draws)
    for test in result["sensitivity"]:
        for key, j in [("earliest", 0), ("latest", test["offset"])]:
            eligible = [d for d in draws if d[test["request"]] == j]
            assert test[key] == sum(max(times(d)) <= deadline for d in eligible) / len(eligible)
    blocked = simulation.readiness(dict(state, reservations=tasks + tasks), deadline)
    assert not blocked["sensitivity"] and not any(blocked["coordinated"])
    assert simulation.compare_deadlines(result, blocked) is None


def test_rank_reversal_at_different_deadlines():
    task = dict(slot=1, ability="example", delay=1, jitter=0)
    a = simulation.readiness(dict(snap(), reservations=[task], cue=[1, 1]), 5)
    b = simulation.readiness(dict(snap(), reservations=[dict(task, delay=0, jitter=3)], cue=[1, 1]), 5)
    change = simulation.compare_deadlines(a, b)
    assert change["reversal"] and change["baselineFirst"] == 2 and change["alternativeFirst"] == 1
    assert not simulation.compare_deadlines(a, a)["reversal"]
