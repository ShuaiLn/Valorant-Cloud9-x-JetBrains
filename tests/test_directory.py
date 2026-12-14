import shutil

import pytest

from analytics.index import Index, unique
from analytics.store import SourceError, Store, read, save
from backend.history import directory, matches, roster


def test_alias_and_historical_labels():
    idx = directory()
    g = next(
        g
        for rows in idx.games.values()
        for g in rows
        if idx.teams[g["team1_id"]]["name"] != g["team1_name"]
    )
    sid, tid = g["series_id"], g["team1_id"]
    entry = next(x for x in matches(tid) if x["id"] == sid)
    assert entry["date"] == idx.series[sid]["scheduled_start"][:10]
    assert g["team1_name"] in [x["name"] for x in entry["teams"]]
    assert tid in idx.aliases[g["team1_name"].casefold()]
    assert any(p["team_id"] == tid for p in roster(tid, sid)["players"])
    assert all(not s["tournament"] for s in idx.series.values() if len(s["tournament_candidates"]) > 1)
    assert any(r["maps"] == 0 for r in idx.availability.values())


def test_duplicates():
    a = {"id": "123", "name": "a"}
    assert len(unique([a, a], "id")) == 1
    with pytest.raises(SourceError):
        unique([a, {**a, "name": "b"}], "id")


def test_atomic_directory(tmp_path, monkeypatch):
    i = directory()
    store = Store(tmp_path)
    root = tmp_path / "manifests"
    for k in ("val/series", "meta/games", "meta/teams", "meta/tournaments"):
        path = i.store.meta(i.rev, i.files[k + ".csv"])
        shutil.copy(path, tmp_path / "metadata" / path.name)
    save(root / (i.rev + ".json"), i.files)
    save(root / "current.json", {"sha": i.rev})
    new = "1" * 40
    monkeypatch.setattr("analytics.index.discover", lambda *args: new)
    save(root / (new + ".json"), {"bad": {}})
    assert Index(store).rev == i.rev
    with pytest.raises(SourceError):
        Index(store, force=True)
    assert read(root / "current.json")["sha"] == i.rev
    sid = next(iter(i.supplements))
    path = i.events[sid]["path"]
    change = {**i.files, path: {**i.events[sid], "sha": "0" * 40}}
    del change[i.supplements[sid]["path"]]
    extra = "val/events_000000_grid.jsonl.zst"
    change[extra] = {**i.events[sid], "path": extra}
    save(root / (new + ".json"), change)
    nxt = Index(store)
    assert nxt.rev == new and not nxt.availability[sid]["supplement"]
    assert not nxt.availability["000000"]["metadata"]
    assert read(root / "current.json")["delta"] == {"added": 1, "removed": 1, "changed": 1}
    assert not store.stats["source_bytes"] and not store.stats["requests"]
