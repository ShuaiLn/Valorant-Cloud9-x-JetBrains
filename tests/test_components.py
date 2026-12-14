from concurrent.futures import ThreadPoolExecutor

from analytics.components import Planner, dependencies
from analytics.index import Index
from backend.cache import key


def test_component_expansion_and_models(tmp_path):
    idx = Index()
    sid = idx.candidates("Cloud9")[0]
    planner = Planner(idx, root=tmp_path)
    with ThreadPoolExecutor(3) as pool:
        rows = list(pool.map(lambda _: planner.materialize(sid), range(3)))
    assert sum(r["cache"]["event_passes"] for r in rows) == 1
    assert rows[0]["results"] == rows[2]["results"]
    game = idx.games[sid][0]["game_id"]
    one = planner.materialize(sid, game=game)
    assert one["cache"]["reused"] == 6 and list(one["results"]["maps"]) == [game]
    calls = []

    def compute(value, filters):
        calls.append(value["cache"]["event_passes"])
        return {"participants": len(value["players"][game])}

    for version in ("radar-1", "radar-1", "radar-2"):
        planner.aggregate(sid, "player-features", compute, ["players"], game=game, model=version)
    assert calls == [0, 0]
    upgrade = Planner(idx, root=tmp_path, versions={"players": "2"})
    assert upgrade.materialize(sid)["cache"]["components"] == ["players"]
    idx.supplements.pop(sid)
    changed = planner.materialize(sid)
    assert changed["cache"]["event_passes"] == 0 and all(x[3] is None for x in changed["utility"])
    path = planner.path(sid, "economy", dependencies(idx, sid))
    path.unlink()
    assert planner.materialize(sid)["cache"]["components"] == ["economy"]
    assert (
        Planner(idx, "different", tmp_path).materialize(sid, ["players"])["cache"]["event_passes"] == 1
    )


def test_compatible_keys():
    base = key("v", "1")
    for name in ("game", "algorithm", "policy", "model", "audience", "filters", "component"):
        assert key("v", "1", **{name: "other"}) != base
    assert key("v", "1", filters={"x": 1, "y": 2}) == key("v", "1", filters={"y": 2, "x": 1})
