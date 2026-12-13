from analytics.index import Index
from analytics.stream import cache_key, initial, normalize, plan, snapshot, update


def test_state():
    state = {}

    def put(p, t=1, full=False):
        update(state, [{"id": "a", "players": [{"id": "p", **p}]}], t, full)

    put(
        {
            "currentHealth": 100,
            "position": {"x": 0, "y": 0},
            "inventory": {"items": [{"id": "item", "quantity": 1}]},
        },
        full=True,
    )
    before = snapshot(state, 2)
    put({"currentHealth": 0, "inventory": {"items": [{"id": "item", "quantity": 0}]}}, 3)
    assert before[0]["currentHealth"] == 100 and before[0]["offset_ms"] == -1 and before[0]["inventory"]
    assert not state["p"]["inventory"]
    assert snapshot(state, 4000)[0]["position"] is None
    put({"currentArmor": None}, full=True)
    assert "currentHealth" not in state["p"] and state["p"]["currentArmor"] is None
    put({"deleted": True})
    assert not state


def test_sessions_and_gaps():
    a = initial()

    def apply(seq, id, kind="grid-started-feed"):
        return list(
            normalize(
                a,
                {
                    "sequenceNumber": seq,
                    "occurredAt": "2026-01-01T00:00:00Z",
                    "events": [{"id": id, "type": kind}],
                },
            )
        )

    assert apply(1, "a") and not apply(1, "a")
    a["state"] = {"p": {}}
    assert apply(3, "b", "other") and not a["state"]
    assert not apply(2, "c", "other")
    assert apply(1, "d") and a["session"] == 2
    assert not list(normalize(a, {}))
    assert a["anomalies"] == {"duplicate": 1, "gap": 1, "out_of_order": 1, "malformed": 1}
    assert plan(["positions", "kills"]) == {"state", "time", "kills", "positions"}


def test_scope_versions():
    idx = Index()
    sid = idx.candidates("Sentinels")[0]
    assert cache_key(idx, sid) != cache_key(idx, sid, "preview")
    assert cache_key(idx, sid) != cache_key(idx, sid, modules=["positions"])
    assert cache_key(idx, sid) != cache_key(idx, sid, filters={"test": 1})
