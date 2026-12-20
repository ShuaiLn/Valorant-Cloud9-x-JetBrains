import pytest
from analytics.continuations import (
    Templates,
    windows,
    casts,
    legal_modes,
    movement_errors,
    utility_heads,
)
from backend import simulation
from tests.test_lab import snap


def test_trajectories():
    actors = list("abcde")
    prefix = dict(
        series="one",
        id="round",
        calibrated=True,
        covered=True,
        permitted=True,
        actors=actors,
        roles=actors,
        agents=actors,
        remaining=10,
        lives=dict.fromkeys(actors, 1),
        map="m",
        layout="l",
        patch="p",
        side="attack",
        phase="active",
        economy="verified",
        history=["A"],
        cut=1,
        end=9,
        available=10,
    )
    obs = {a: dict(region="B", life=1, alive=True, verified=True) for a in actors}
    actual = windows(prefix, [(1, obs)], 1)
    assert actual and not windows(prefix, [(1, obs)], 3)
    assert not windows(dict(prefix, calibrated=False), [(1, obs)], 1)
    broken = {**obs, "a": dict(obs["a"], life=2)}
    assert not windows(prefix, [(1, broken)], 1)
    assert not windows(prefix, [(1, broken), (3, obs)], 3)
    templates = Templates(["one"], ["later"], 10)
    templates.add(prefix, "joint", 1, actual)
    with pytest.raises(ValueError):
        templates.add(prefix, "joint", 1, actual)
    with pytest.raises(ValueError):
        templates.predict(prefix, "joint", 1, 1)
    q = dict(prefix, cut=11, series="later")
    assert templates.predict(q, "joint", 1, 1)["modes"] == [(actual, 1)]
    assert templates.predict(q, "joint", 1, 2) is None
    assert templates.predict(dict(q, patch="other"), "joint", 1, 1) is None
    assert templates.predict(q, "joint", 3, 1) is None
    a = [{1: (0, 0)}] * 5
    b = [{1: (3, 4)}] * 5
    m = movement_errors([(a, 0.8), (b, 0.2)], b, 1)
    assert m["weightedFDE"] == 4 and m["minADE"] == 0
    assert movement_errors([(a, 1)], b, 3) is None


def test_utility():
    prefix = dict(followup=True, remaining=7, inventory={(0, "example"): 1})
    e = dict(elapsed=1, slot=0, ability="example", verified=True, ready=True, alive=True, origin="A")
    assert casts(prefix, [], 5) == ()
    assert casts(dict(prefix, followup=False), [], 5) is None
    assert casts(prefix, [e, dict(e, elapsed=3)], 5) is None
    head = utility_heads([(casts(prefix, [e], 5), 0.7), ((), 0.3)])
    assert head["landing"] == {None: 0.7} and head["origin"] == {"A": 0.7}
    state = dict(snap(), time=0)
    bad = [[dict(kind="cast", time=1, actor="P0", target="missing")]]
    assert legal_modes(state, [(bad, 1)], {}, 5) == dict(removed=1, conditional=[])
    assert legal_modes(state, [(bad, 0.5), ([], 0.5)], {}, 5) == dict(removed=0.5, conditional=[([], 1)])


def test_simulation_abstains():
    s = snap()
    result = simulation.chunk(s, 5, 0, 32, 6, templates=[])
    assert simulation.aggregate([result], 64)["censored"] == 32
    with pytest.raises(ValueError):
        simulation.aggregate([result, result], 64)


def test_conditional_tasks():
    from analytics.conditional import (
        purchase,
        conditional,
        rank_alternatives,
        select_smoothing,
        match_features,
    )

    q = dict(
        id="p",
        team="A",
        lineup="r1",
        series="x",
        opponent="B",
        cut=30,
        patch="11.00",
        map="A",
        layout="v",
        side="attack",
        economy="Eco",
        credits=1000,
        target="Eco",
    )
    r = dict(q, series="a", available=12, end=10, permitted=True, round=1, won=True, combo="same")
    rows = [
        r,
        dict(r, series="b", team="B", won=False, target="Full Buy"),
        dict(r, series="c", available=31, won=False),
    ]
    assert match_features(rows, q) == [1, 1, 1]
    assert match_features(rows, dict(q, cut=12)) is None
    labels = ["Eco", "Full Buy"]
    assert select_smoothing(rows, [q], labels, ["side"]) == 0
    assert conditional(rows, q, labels, ["side"], 1, 1)["mass"] == [0.75, 0.25]
    assert conditional(rows, dict(q, lineup="r2"), labels, ["side"], 1, 1)["levels"] == ["reference"]
    assert rank_alternatives(rows, q, {"same": 500, "expensive": 1500}, "combo") == [
        dict(choice="same", rounds=1, series=1, wins=1, cost=500)
    ]
    players = [
        dict(id=str(i), role="r", full=False, legal=True, spent=800, credits=1000, reference=3000)
        for i in range(5)
    ]
    catalog = dict(version="5B", patch="11.00")
    assert purchase(players, "11.00", catalog, pistol=False, overtime=False) == "Force Buy"
    assert purchase(players, "11.01", catalog, pistol=False, overtime=False) is None
    assert purchase(players[1:], "11.00", catalog, pistol=False, overtime=False) is None


def test_stale_or_incomplete_validation_never_scores():
    from backend.forecast import validated_score, VERSION
    from backend.fusion import digest

    model = {"mean": [0], "scale": [1], "bias": [0], "coef": [[1]], "temperature": 1}
    row = {"task": "round", "map": "m", "patch": "v", "teams": ["a", "b"], "x": [0]}
    result = dict(n=300, logLoss=0.4, brier=0.2, ece=0.02)
    d = dict(approved=True, interval=[0.1, 0.8], minimum=10, count=10)
    card = dict(
        task="round",
        series=200,
        rows=1000,
        version=VERSION,
        signature="s",
        validation="Validated",
        artifact=digest(model),
        reviewed=True,
        calibrated=True,
        leakFree=True,
        logistic=result,
        baselines=[dict(result, logLoss=0.5, brier=0.25)],
        expires="2027-01-01T00:00:00Z",
        domains={digest(["m", "v", ["a", "b"]]): d},
    )
    registry = dict(
        version=VERSION, release=True, cards={"round": card}, models={"round": model}, signature="s"
    )
    assert validated_score(registry, "round", row, 1) == [0.5, 0.5]
    assert validated_score(registry, "round", dict(row, patch="other"), 1) is None
    assert validated_score(registry, "round", row, 2000000000) is None
    card["reviewed"] = False
    assert validated_score(registry, "round", row, 1) is None
