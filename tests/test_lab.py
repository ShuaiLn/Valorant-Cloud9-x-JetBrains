from datetime import date
from uuid import uuid4
import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError
from backend import forecast as f, jobs, simulation as sim, tactics
from backend.app import app
from backend.auth import transaction, issue
from backend.config import settings


def snap():
    return sim.Snapshot(
        team="Blue",
        opponent="Red",
        map="Practice",
        layout="manual",
        patch="11.00",
        reference=date(2026, 12, 1),
        side="attack",
        phase="active",
        remaining=20,
        spike="dropped",
        score=(1, 1),
        context="Practice",
        cue=(3, 10),
        lineup=[
            sim.Slot(player=f"P{i}", agent=f"A{i}", role="Unknown", region="A", charges={"example": 1})
            for i in range(10)
        ],
    ).model_dump(mode="json")


def test_joint_resource_rehearsal():
    s = snap()
    task = dict(slot=1, ability="example", delay=1, jitter=0)
    s.update(cue=[1, 1], reservations=[task, dict(task, slot=2)])
    sim.Snapshot.model_validate(s)
    assert sim.draw(s, 1, 0, 1)[0] == "Incomplete"
    name, trace = sim.draw(s, 1, 0, 2)
    assert name == "Ready" and len(trace) == 3 and trace[-1]["remaining"] == 0
    assert s["lineup"][0]["charges"]["example"] == 1
    s["reservations"].append(task)
    name, trace = sim.draw(s, 1, 0, 2)
    assert name == "Unavailable" and [e["kind"] for e in trace] == ["cue", "unavailable"]
    s["reservations"] = [dict(task, ability="unknown")]
    with pytest.raises(ValidationError):
        sim.Snapshot.model_validate(s)
    s["reservations"] = [dict(task, jitter=5)]
    s["lineup"][0].update(alive=False, health=0)
    assert sim.draw(s, 1, 0, 10)[0] == "Unavailable"
    assert sim.aggregate([sim.chunk(s, 1, 0, 32, 4)], 32) == sim.aggregate(
        [sim.chunk(s, 1, 0, 16, 4), sim.chunk(s, 1, 16, 32, 4)], 32
    )


def test_score():
    assert f.split([(1, 2, "a"), (2, 3, "b"), (4, 6, "c"), (7, 8, "d")]) == [["a", "b"], ["c"], ["d"]]
    assert f.frequencies([0, 1], {}, {0: 1}, 1) is None
    assert f.frequencies([0, 1], {0: 1}, {1: 1}, 1) == [0.5, 0.5]
    assert f.adapt([0, 1], [1, 0], 5, 5, True) == [0.5, 0.5]
    assert f.swing(None, [1, 0]) is None
    assert f.swing([0.5, 0.5], [0.75, 0.25]) == -0.25
    with pytest.raises(ValueError):
        f.distribution([float("nan"), 1])
    m = f.metrics([1, 0], [[0.0, 1.0], [1.0, 0.0]])
    assert m["ece"] == m["brier"] == m["logLoss"] == 0 and m["bins"][9][0] == 2
    for n, total, expected in [(199, 1000, False), (200, 999, False), (200, 1000, True)]:
        assert (
            f.gates(
                n,
                total,
                m,
                [dict(m, logLoss=0.1, brier=0.2)],
                reviewed=True,
                domain=True,
                leak_free=True,
                calibrated=True,
            )
            == expected
        )
    counts = f.transitions([("q", ["a", "a", "b", None, "c"])])
    assert f.next_state(counts, "q", ["a", "a"], 1, True)["mass"] == {"b": 1}
    assert f.next_state(counts, "q", ["b"], 1) is None
    assert f.displacement({1: (0, 0), 3: (1, 2)}, {1: (3, 4)}, 3) == dict(
        ade=5, fde=None, matched=1, requested=2
    )
    x = ("q", "cast", 1, (0, 0), None)
    seq = f.sequence([x, x], [x])
    assert seq["f1"] == pytest.approx(2 / 3) and seq["landing"] is None and seq["edit"] == 0.5
    assert f.ranking(["a"], {"a": 2})["ndcg"] == 1


def test_labels():
    events = [
        dict(
            kind="cross",
            actor=i,
            site="A",
            attacking=True,
            edge=str(i),
            time=i,
            verified=True,
            alive=True,
        )
        for i in range(3)
    ]
    label = tactics.classify(events, True, True)
    assert label["primary"] == "A" and "split" in label["tags"] and label["timing"] == "rush"
    assert tactics.classify(events)["primary"] == "unknown"
    q = dict(
        cut=200,
        series="x",
        remaining=50,
        map="m",
        phase="active",
        rules="v",
        layout="a",
        patch="1",
        spike="dropped",
        side="attack",
        team="a",
        opponent="b",
        roster=["1"],
        agents=["a"],
        roles=["p"],
        alive=["p"],
        armor=0,
        health=100,
        credits=800,
        charges=[],
        items=[],
        buy="eco",
        initial=[],
        regions=["A"],
        score=0,
        margin=0,
        outcomes=[],
        context="opening",
    )

    def past(i):
        return dict(
            q, cut=100, series="y", round=i, game="g", stamp=100, end=120, available=140, permitted=True
        )

    rows = [past(i) for i in range(9)] + [dict(past(9), series="z", available=201)]
    result = tactics.search(q, rows, 1, True)
    assert len(result["examples"]) == 3 and result["sparse"] and result["examples"][0]["score"] == 1
    assert not tactics.search(q, rows, 2)["examples"]
    assert not tactics.search(q, [dict(past(1), stamp=101)], 1)["examples"]
    assert "score" not in tactics.search(q, rows, 1)["examples"][0]


@pytest.mark.parametrize("budget", [64, 256, 1024])
def test_restore(budget):
    s = snap()

    def run(size):
        return sim.aggregate(
            [sim.chunk(s, 77, i, i + size, 6) for i in range(0, budget, size)][::-1], budget
        )

    assert run(32) == run(16) and run(32)["winProbability"] is None
    with pytest.raises(ValueError):
        sim.chunk(s, 0, 0, 33, 6)
    with pytest.raises(ValueError):
        sim.draw(s, -1, 0, 6)
    assert sim.draw(s, 1, 0, 6, [("c", 1, [[{"kind": "combat"}]])]) == ("censored", [])
    assert sim.paired(["a"], ["b"], "b")["delta"] == 1


def test_rules():
    state = dict(snap(), time=0)
    rules = dict(
        verified=True,
        domain=("Practice", "manual", "11.00"),
        edges={("A", "B"): dict(min=2, max=4, blocked=False)},
        casts={("A0", "example"): dict(targets={("A", "B")}, cooldown=4, duration=1)},
        sites={"B"},
        plant=4,
        defuse=7,
    )
    move = dict(kind="move", actor="P0", time=2, to="B")
    cast = dict(kind="cast", actor="P0", ability="example", time=1, target="B")
    nxt = sim.transition(state, [cast], rules, 6)
    assert nxt["lineup"][0]["charges"]["example"] == 0 and state["lineup"][0]["charges"]["example"] == 1
    assert sim.transition(state, [move], rules, 6)["lineup"][0]["region"] == "B"
    for batch in [
        [dict(move, time=1)],
        [dict(move, to="C")],
        [move, move],
        [dict(move, kind="plant")],
        [dict(cast, target="C")],
    ]:
        with pytest.raises(ValueError):
            sim.transition(state, batch, rules, 6)
    with pytest.raises(ValueError):
        sim.transition(nxt, [dict(cast, time=2)], rules, 6)
    state["lineup"][0]["alive"] = False
    with pytest.raises(ValueError):
        sim.transition(state, [move], rules, 6)
    with pytest.raises(ValidationError):
        sim.Snapshot.model_validate(dict(snap(), spike="planted"))


@pytest.fixture
def clients():
    assert settings.local
    accounts = [issue(), issue()]
    clients = []
    try:
        for _, code in accounts:
            c = TestClient(
                app, base_url="https://127.0.0.1/api/v1/", headers={"origin": settings.origin}
            )
            assert c.post("auth/access-code", json={"code": code}).status_code == 200
            clients.append(c)
        yield clients
    finally:
        for c in clients:
            c.close()
        with transaction() as db:
            for owner, _ in accounts:
                db.execute("DELETE FROM private.codes WHERE id=%s", (owner,))


def test_jobs(clients):
    c, other = clients
    v = c.post("scenarios", json=dict(snapshot=snap())).json()
    route = "scenarios/" + v["root"] + "/versions"
    assert other.get(route + "/" + v["version"]).status_code == 404
    assert c.get("scopes/" + v["version"]).status_code == 404
    assert c.get("models/round/validation").json()["prediction"] is None
    b = c.post(route, json=dict(parent=v["version"], snapshot=dict(snap(), cue=[2, 4]))).json()
    assert b["changes"] == ["cue"]
    ids = []
    for version in [v, b]:
        params = dict(
            request_key=str(uuid4()),
            version=version["version"],
            seed=42,
            budget=64,
            horizon=6,
            mode="manual-timing",
        )
        r = c.post("simulations", json=params)
        assert r.status_code == 202, r.text
        jid = r.json()["id"]
        ids.append(jid)
        assert c.post("simulations", json=params).json()["id"] == jid
        assert c.post("simulations", json=dict(params, seed=21)).status_code == 409
        assert other.get("simulations/" + jid).status_code == 404
        assert jobs.execute()
        assert c.get("simulations/" + jid).json()["completed"] == 32
        if version == v:
            assert c.post(f"jobs/{jid}/cancel").json()["state"] == "CANCELLED"
            assert c.post(f"jobs/{jid}/retry").json()["state"] == "QUEUED"
        assert jobs.execute()
        result = c.get(f"simulations/{jid}/windows").json()
        assert result["completed"] == 64 and result["winProbability"] is None
        assert c.post(f"simulations/{jid}/interpretations").status_code == 403
        assert c.get("jobs/" + jid).json()["scenario"] == version["version"]
    result = c.post("scenarios/compare", json=dict(baseline=ids[0], alternative=ids[1])).json()
    assert result["cue"]["delta"] > 0


def test_denied_domains_and_scopes(clients, monkeypatch):
    from backend import lab
    from backend.config import GRID_REVISION

    a, b = clients
    data = {"sources": {"a": "version"}}
    sample = dict(selected=[dict(source="GRID Starter", version=GRID_REVISION, id="a", games=["g1"])])
    snap1 = {"teams": {"T": {"modules": {"Results": sample}}}}
    assert lab.selection(snap1, data) == {"a": {"g1"}}
    sample["selected"][0]["version"] = "unknown"
    assert not lab.selection(snap1, data)
    v = a.post("scenarios", json={"snapshot": snap()}).json()
    params = dict(task="round", version=v["version"])
    answer = a.post("predictions", json=params).json()
    assert answer["prediction"] is None
    assert b.get("predictions/" + answer["id"]).status_code == 404
    assert a.get("predictions/" + answer["id"]).json() == answer
    assert a.get("maps/Practice/navigation").json()["verified"] is False
    assert not a.get("scenarios/" + v["version"] + "/neighbors?tier=4").json()["examples"]
    assert a.post("scenarios", json={"snapshot": snap(), "forecast": 0.7}).status_code == 422
    monkeypatch.setenv("GRID_DISABLED", "1")
    assert lab.local_data({"tag": "grid1-participant"}) is None
