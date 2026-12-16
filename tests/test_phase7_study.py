"""Synthetic fixtures for eligibility and invariance. No validation credit."""

from types import SimpleNamespace

import numpy as np
import pytest

from analytics.ability_sample import sequences
from analytics.ability_study import batches, fit_casts, pairs
from analytics.population import eligible
from analytics.prefixes import extract, history
from backend.forecast import metrics, score
from benchmarks.expanded import fit, project
from benchmarks.native_study import spatial_rows
from benchmarks.utility_calibration import probabilities, stats, summary


def game(s, g=1):
    return dict(
        game_id=s + str(g),
        map="Practice",
        patch="11",
        game_number=str(g),
        team1_id="A",
        team2_id="B",
        team1_score="13",
        team2_score="10",
        winner_team_id="A",
        started_at="2025-01-0" + s + "T0" + str(g) + ":00:00Z",
    )


def directory():
    games = {s: [game(s), game(s, 2)] for s in ("1", "2", "3", "4")}
    return SimpleNamespace(games=games, all_games=games.copy(), events={s: dict(sha=s) for s in games})


def test_independence():
    index = directory()
    assert list(eligible(index, {"4"})) == ["1", "2", "3"]
    index.events["1"] = index.events["2"]
    index.all_games["3"] = []
    assert list(eligible(index, {"4"})) == []


def test_future_map_labels_and_development_results_do_not_enter_priors():
    index = directory()
    split = [["1"], ["2"], ["3", "4"]]
    baseline = history(index, split)
    for g in index.games["2"]:
        g.update(team1_score="10", team2_score="13", winner_team_id="B")
    new = history(index, split)
    for before, after in zip(baseline, new, strict=True):
        if before[0] != "2" or before[3] != "22":
            assert before[-2] == after[-2]
    assert any(before[-1] != after[-1] for before, after in zip(baseline, new, strict=True))


def test_unknown_mass_and_gaps():
    series = [("sample", [["m", 1, "p", "a", [[1, "a"], [2, "b"], None, [4, "a"], [5, "a"]]]])]
    assert len(list(pairs(series))) == 2
    model = fit_casts(series)
    assert all(x > 0 for x in model["prior"])
    changed = [("sample", [["m", 1, "p", "a", [[1, "a"], [2, "b"], None, [4, "new"], [5, "new"]]]])]
    a, b = [next(batches(model, d)) for d in (series, changed)]
    assert np.array_equal(a[-1][0], b[-1][0]) and b[2][-1] == len(model["vocab"])
    q = probabilities(b[3], b[4], 1, 1.4)
    result = summary(stats(b[2], q))
    base = metrics(b[2].tolist(), q.tolist())
    assert all(result[k] == pytest.approx(base[k]) for k in ("logLoss", "brier", "accuracy", "ece"))


def test_ordering_breaks_on_ties_and_unverified_results():
    g = game("1")
    cast = lambda t: [[1, t, 1, 1, "11", 1, str(t)], "x", "A", None]
    begin = 1735693200000
    result = dict(verified=True, rounds=[[1, "A", begin + 10000]])
    data = dict(utility=[cast(begin + i) for i in (1, 2, 2, 3, 4)], results=dict(maps={"11": result}))
    seq = sequences([g], data)
    assert len(list(pairs([("s", seq)]))) == 1
    result["verified"] = False
    assert not sequences([g], data)


def test_observed_endpoints_do_not_create_landings():
    key = [1, 500, 1, 1, "g", 1, "e"]
    points = [
        ([1, t, 1, 1, "g", 1, k], [["p", [x, 0]]])
        for t, k, x in [(100, "a", 0), (500, "e", 1), (1520, "b", 2)]
    ]
    game = dict(name="P", patch="11", verified=True, rounds=[[1, "A", 4000]])
    data = dict(
        utility=[(key, "p", "call", None)], kills=[], positions=points, results=dict(maps={"g": game})
    )
    part = spatial_rows(data)
    assert not part["utility"] and part["motion"][0][:2] == [1, 20]
    data["kills"] = [dict(key=[1, 1000, 1, 1, "g", 1, "x"], target="p")]
    assert not spatial_rows(data)["motion"]


def test_prefix_recovery_is_known_before_current_round():
    g = game("1")
    start = 1735693200000
    d = dict(
        utility=[],
        positions=[],
        economy=[],
        kills=[],
        results=dict(
            maps={
                "11": dict(
                    verified=True, winner="A", rounds=[[1, "A", start + 100], [2, "B", start + 200]]
                )
            }
        ),
    )
    row = extract("s", [g], d)["rows"][0]
    assert row[1] == "recovery" and row[-1] == 1 and row[2] == start + 101
    d["results"]["maps"]["11"]["rounds"][1][1] = "A"
    nextrow = extract("s", [g], d)["rows"][0]
    assert nextrow[:-1] == row[:-1] and nextrow[-1] == 0


def test_portable_score_and_missing():
    x = np.array([[0, 1], [1, 2], [2, 3], [3, 4]], dtype=float)
    model = fit(x, [0, 0, 1, 1], 0.2)
    np.testing.assert_allclose(project(model, x), [score(model, v)[1] for v in x])
    with pytest.raises(ValueError):
        score(model, [float("nan"), 1])


def test_local_summary_is_permission_gated(monkeypatch):
    from backend import lab

    monkeypatch.setattr(lab, "local_data", lambda session: None)
    cards = lab.cards({"tag": "grid1-participant"})
    assert len(cards) == 47 and all(not c["series"] and c["prediction"] is None for c in cards)


def test_ordered_scoring_counts_unseen_and_partial_matches():
    from benchmarks.phase7_review import sequence_scores

    assert sequence_scores([0, 1], [0, 1], 2) == [1, 0]
    assert sequence_scores([0, 2], [0, 2], 2) == [0, 0.5]
    assert sequence_scores([1, 0], [0, 1], 2) == [0, 1]


def test_block_unauthorized_feature_extraction(monkeypatch):
    from analytics.cohort import authorize

    monkeypatch.setenv("GRID_DISABLED", "1")
    with pytest.raises(PermissionError):
        authorize()
