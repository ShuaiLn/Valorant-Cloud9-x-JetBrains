"""Practical amendment. Synthetic rows exercise contracts only. No fabricated study results."""

from copy import deepcopy

import orjson
import pytest
from fastapi import HTTPException
from pydantic import ValidationError

from analytics.practice import paired_state, neighbors, prior_copy
from analytics.observed_routes import tracks, cell, anchor, page, summarize
from backend.config import GRID_END
from backend.practice import practice, Read, schedules


def test_paired_state_is_prefix_only():
    model = dict(mean=[0] * 4, scale=[1] * 4, bias=[0.0], coef=[[0.1, 0.7, 0.0001, 0.03]], temperature=1)
    a = [
        "s",
        "round",
        [100, 2, 1, "before"],
        "e/before",
        "p",
        "m",
        "one",
        "two",
        False,
        [1, 0, 100, 0],
        0,
    ]
    b = deepcopy(a)
    b[2][-1] = "after"
    b[3] = "e/after"
    b[9] = [1, 1, 100, 1]

    def run(limit=99):
        return paired_state(model, a, b, limit, (100, 2, 1, "e"))

    v = run()
    assert 0 < v["before"] < v["after"] < 1 and v["delta"] == pytest.approx(v["after"] - v["before"])
    b[10] = a[10] = 1
    assert run() == v and run(100) is None
    for i, bad in [
        (2, [101, 2, 1, "after"]),
        (3, "wrong/after"),
        (9, [2, 1, 100, 1]),
        (9, [1, 1, None, 1]),
        (9, [1, 1, 100, 0]),
        (6, "unknown"),
    ]:
        old = b[i]
        b[i] = bad
        assert run() is None
        b[i] = old


def test_weighted_retrieval_tiers_clocks_and_rank():
    q = dict(
        ref=9,
        sid="q",
        map="A",
        patch="1",
        tick=1000,
        end=1100,
        roster=["a"],
        agents=["agent"],
        margin=0,
        alive=0,
        value=0,
    )
    c = dict(q, ref=1, sid="c", tick=5, end=10)
    rows = [
        dict(c, ref=2, alive=4),
        c,
        c,
        dict(c, ref=3, roster=[], agents=[]),
        dict(c, ref=4, patch="2"),
        dict(c, ref=5, end=1000),
        dict(c, ref=6, sid="q"),
        dict(c, ref=7, tick=11),
        dict(c, ref=8, map=None),
    ]
    tiers = neighbors(q, rows)
    assert [(v["ref"], v["score"]) for g in tiers for v in g["examples"]] == [
        (1, 100),
        (2, 90),
        (3, 85),
        (4, 85),
    ]
    assert tiers[1]["examples"][0]["missing"] == ["agents", "roster"]
    assert tiers == neighbors(q, list(reversed(rows)))
    assert neighbors(q, [dict(c, roster=[], agents=[], alive=None)]) == []
    assert prior_copy([(1, ["a", "x"]), (2, ["b"])], "a") == (1, ["a", "x"])


def frame(t, x, kind="move", alive=True, gap=False, paused=False):
    fields = {"alive": alive, "position": {"x": x, "y": 12}}
    raw = orjson.dumps([["one", "team", "attacker" if not t else None, fields]])
    return ("s", int(t * 1e9), 1, 1, str(t), "", 1, kind, False, gap, paused, None, raw)


def test_one_life_and_frozen_anchor():
    seq = [
        frame(0, -1, "round-ended-freezetime"),
        frame(0.5, 1200),
        frame(1, 2500),
        frame(1.5, 2700, "player-completed-plantBomb"),
        frame(3, 2900, "team-won-round"),
    ]
    assert cell(-1, 12) == "-1,0"
    weights = {str(k): 0.5 for k in (1, 3, 5, 10, 20)}
    first = anchor(tracks(seq[:2])[0], weights)
    assert first == anchor(tracks(seq)[0], weights)
    assert first["estimates"][0] == [1, 2401, 12]
    row = list(summarize(seq, weights))[0]
    assert len(row["routes"]) == 2 and "Rotation proxy" in row["tags"] and row["plant"] == "1.5"
    row.update(sid="s", game="m", number=1, name="T")
    view = page({"rows": [row]}, "-1,0")
    assert view["total"] == 1 and view["edges"][0]["median"] == 0.5
    with pytest.raises(KeyError):
        page({"rows": [row]}, "1,9")
    for bad in [
        frame(0.5, 1200, alive=False),
        frame(0.5, 1200, gap=True),
        frame(0.5, 1200, paused=True),
        frame(4, 1200),
    ]:
        assert all(len(lane) == 1 for lane in tracks([seq[0], bad]))
    assert tracks([seq[0], frame(0, 4000)]) == []


def test_bounded_paired_sampling():
    a = schedules([1, 3, 4])
    assert len(a) == 256 and a == schedules([1, 3, 4])
    assert schedules([2, 6, 8]) == [2 * t for t in a]
    for t in ([], [1], [0, 1], [1, 121]):
        assert not schedules(t)


def test_deny_nonparticipant_and_expiry(monkeypatch):
    from backend import practice as api

    with pytest.raises(ValidationError):
        Read(view="round", ref=-1)
    with pytest.raises(ValidationError):
        Read(view="routes", source="../../secret")
    with pytest.raises(ValidationError):
        Read(view="overview", feature=1)

    def deny(tag):
        with pytest.raises(HTTPException) as exc:
            practice(Read(view="overview"), {"tag": tag})
        assert exc.value.status_code == 403

    for t in ("grid1-judge", "visitor", None):
        deny(t)
    monkeypatch.setenv("GRID_DISABLED", "1")
    deny("grid1-participant")
    monkeypatch.setenv("GRID_DISABLED", "0")
    monkeypatch.setattr(api.settings, "local", False)
    deny("grid1-participant")


def test_practical_signed_acceptance():
    """Audit every indexed pair, evidence tier and route. No raw streams or held-out targets."""
    from analytics.practice import authenticated, partition, load, KEY, REG
    from analytics.cohort import ROOT
    from backend.fusion import digest
    from backend.practice import project
    from collections import Counter
    from time import perf_counter
    from statistics import median
    import psutil

    if not (ROOT / (KEY + ".pack")).exists():
        pytest.skip("Private index unavailable")
    doc = authenticated()
    assert doc["release"] is False and doc["model"] == digest(load(REG + "-frozen"))
    data = load("phase7-expanded-2")
    ids = {s for s, _, _ in doc["keys"]}
    assert ids == set(data["events"]).intersection(data["split"][1])
    assert not ids.intersection(data["split"][2])
    events = []
    rows = {}
    for sid in ids:
        for r in partition(doc, "series-" + sid):
            assert [r["sid"], r["game"], r["number"]] == doc["keys"][r["ref"]]
            assert r["sid"] == sid and r["tick"] > doc["trainedUntil"]
            rows[r["ref"]] = r
            for t in r["teams"]:
                assert t["style"]["first"] <= t["style"]["actions"] <= t["style"]["covered"]
                assert t["history"]["wins"] <= t["history"]["n"]
            u = r["utility"]
            if u:
                assert not u["prior"] or u["prior"] < r["number"]
                assert all(a["ms"] < b["ms"] for a, b in zip(u["recorded"], u["recorded"][1:]))
                assert all(c["ms"] + u["start"] > r["tick"] or not c["agent"] for c in u["recorded"])
            for e in r["events"]:
                assert r["tick"] <= e["tick"] < r["end"]
                assert 0 <= e["before"] <= 1 and 0 <= e["after"] <= 1
                assert e["delta"] == pytest.approx(e["after"] - e["before"])
                calculated = round(
                    abs(e["delta"]) * 100
                    + 2 * max(0, e["multi"] - 1)
                    + min(abs(e["valueChange"]) / 1000, 5),
                    3,
                )
                assert e["points"] == calculated
                events.append(e)
    assert len(events) == doc["stats"]["events"] == len({e["id"] for e in events})
    assert [e["id"] for e in sorted(events, key=lambda x: (-x["points"], x["id"]))[:20]] == [
        e["id"] for e in partition(doc, "rank")
    ]
    links = partition(doc, "index")
    pages = load(KEY + "-pages")
    assert sum(bool(x) for x in links) == doc["stats"]["links"]
    for i, tiers in enumerate(links):
        if i % 64 == 0:
            assert partition({"hashes": pages["parts"]}, "page-" + str(i // 64)) == links[i : i + 64]
        q = rows[i]
        for tier in tiers:
            scores = [v["score"] for v in tier["examples"]]
            assert scores == sorted(scores, reverse=True)
            for example in tier["examples"]:
                c = rows[example["ref"]]
                assert c["sid"] != q["sid"] and c["end"] < q["tick"] and c["map"] == q["map"]
                assert (c["patch"] == q["patch"]) == tier["label"].startswith("Same")
                assert example["coverage"] >= 70 and example["score"] == pytest.approx(
                    sum(example["parts"].values())
                )
    tags = Counter()
    total = 0
    supported = 0
    for g in doc["groups"]:
        group = partition(doc, "graph-" + str(g["id"]))
        tags.update(t for row in group["rows"] for t in row["tags"])
        for source in page(group)["starts"]:
            view = page(group, source)
            assert all(e["target"] != source and e["median"] > 0 for e in view["edges"])
            assert sum(e["count"] for e in view["edges"]) == view["total"]
            total += view["total"]
            supported += sum(e["count"] >= 2 for e in view["edges"]) >= 2
    assert dict(tags) == doc["stats"]["tags"] and total == doc["stats"]["edges"] and supported > 0
    assert pages["evidence"]["series"] == 7 and pages["evidence"]["n"] == 258
    assert not project(Read(view="replay", series="00", game="absent", ref=1))
    sid, gid, n = doc["keys"][0]
    views = []
    for req in (
        Read(view="overview"),
        Read(view="round"),
        Read(view="routes"),
        Read(view="replay", series=sid, game=gid, ref=n),
    ):
        times = []
        for _ in range(5):
            start = perf_counter()
            value = practice(
                req, {"tag": "grid1-participant", "code_end": GRID_END, "session_end": GRID_END}
            )
            assert 0 < value["ttl"] <= 300
            encoded = orjson.dumps(value)
            times.append((perf_counter() - start) * 1000)
        assert len(encoded) < 524288 and b'"coef"' not in encoded and b'"bias"' not in encoded
        if req.view == "replay":
            assert value["body"]["events"][0]["id"] == rows[0]["events"][0]["id"]
        views.append([req.view, len(encoded), round(median(times), 2)])
    packs = list(ROOT.glob(KEY + "*.pack"))
    print(
        "Signed evidence",
        views,
        "supported starts",
        supported,
        "packs",
        len(packs),
        sum(f.stat().st_size for f in packs),
        "peak",
        psutil.Process().memory_info().peak_wset,
    )
