from hashlib import sha1, sha256
from pathlib import Path
from tempfile import TemporaryDirectory

import httpx
import pytest
import zstandard as zstd

from analytics.index import TEAMS, Index, delta, discover, tree
from analytics.store import SourceError, Store, lock, save
from backend.config import settings


@pytest.fixture
def root():
    with TemporaryDirectory(dir=settings.root / "temporary") as folder:
        yield Path(folder)


def test_manifest_fallback(root):
    def handler(req):
        if req.url.query:
            return httpx.Response(200, json={"truncated": True, "tree": []})
        data = (
            [{"path": "val", "type": "tree", "sha": "b"}]
            if req.url.path.endswith("/a")
            else [{"path": "data", "type": "blob", "sha": "c"}]
        )
        return httpx.Response(200, json={"truncated": False, "tree": data})

    s = Store(root, httpx.Client(transport=httpx.MockTransport(handler)))
    assert tree(s, "a")[-1]["path"] == "val/data"
    assert delta({"x": {"sha": "a"}, "y": {}}, {"x": {"sha": "b"}, "z": {}}) == {
        "changed": 1,
        "added": 1,
        "removed": 1,
    }


@pytest.mark.parametrize(
    "scenario", ["corrupt", "etag", "badpart", "hash", "unsupported", "invalid_zstd"]
)
def test_integrity(root, scenario, monkeypatch):
    monkeypatch.setattr("analytics.store.sleep", lambda _: None)
    data = (
        zstd.ZstdCompressor().compress(b"fixture" * 200)
        if scenario != "invalid_zstd"
        else b"invalid compressed content"
    )
    oid = sha1(f"blob {len(data)}\0".encode() + data).hexdigest()
    blob = {"sha": oid, "size": len(data), "path": "val/x"}
    calls = []

    def handler(req):
        calls.append(req)
        if req.headers.get("range") and scenario == "etag":
            return httpx.Response(
                206,
                headers={"etag": "changed", "content-range": f"bytes 3-{len(data) - 1}/{len(data)}"},
                content=data[3:],
            )
        return httpx.Response(
            200, headers={"etag": "stable"}, content=(b"x" + data[1:]) if scenario == "hash" else data
        )

    s = Store(root, httpx.Client(transport=httpx.MockTransport(handler)))
    part = root / "temporary" / (oid + ".part")
    part.write_bytes(data[:3])
    save(
        Path(str(part) + ".info"),
        {
            "sha": oid,
            "received": 3,
            "etag": "stable",
            "digest": sha256(b"bad" if scenario == "badpart" else data[:3]).hexdigest(),
        },
    )
    if scenario in ("hash", "invalid_zstd"):
        with pytest.raises(SourceError), s.acquire("rev", blob):
            pass
        assert not s.path(blob).exists()
        return
    with s.acquire("rev", blob) as p:
        assert p.read_bytes() == data
    if scenario == "etag":
        assert len(calls) == 2 and calls[0].headers["if-range"] == "stable"
    if scenario == "badpart":
        assert "range" not in calls[0].headers
    if scenario == "corrupt":
        p.write_bytes(b"x" * len(data))
        with s.acquire("rev", blob) as q:
            assert q.read_bytes() == data
        assert s.stats["corrupt"] == 1


def test_eviction(root):
    s = Store(root, limits={"processed": 100})
    a, b, c = [root / "processed" / i for i in ("a", "b", "c")]
    for p in (a, b, c):
        p.write_bytes(bytes(32))
    with lock(a):
        s.trim("processed")
        assert a.exists() and not b.exists() and c.exists()


def test_real_pinned_index():
    idx = Index()
    assert len(idx.events) == len(idx.series) == 857 and len(idx.supplements) == 856
    assert len(idx.events.keys() - idx.supplements.keys()) == 1
    assert [len(idx.candidates(t)) for t in TEAMS] == [19, 27, 9, 23]
    assert len(idx.search(TEAMS[2], 10)["selected"]) == 9
    assert any(
        idx.resolve(alias) == next(iter(ids)) and idx.teams[next(iter(ids))]["name"].casefold() != alias
        for alias, ids in idx.aliases.items()
        if len(ids) == 1 and next(iter(ids)) in idx.teams
    )
    state = idx.search("Cloud9", 1, "edge", probe=lambda _: None)
    assert state["offset"] == 2 and state["reason"] == "budget"
    state = idx.search("Cloud9", 1, "edge", expand=True, probe=lambda _: None)
    assert state["offset"] == 4
    old = idx.version(idx.candidates("Cloud9")[0])
    idx.events[idx.candidates("Cloud9")[0]]["sha"] = "0" * 40
    assert old != idx.version(idx.candidates("Cloud9")[0])


def test_concurrency_limit_shared_by_stores(root, monkeypatch):
    from concurrent.futures import ThreadPoolExecutor
    from threading import Event

    first, second = Store(root), Store(root)
    ready, entered = Event(), Event()
    monkeypatch.setattr(settings, "downloads", 1)

    def waiting():
        ready.set()
        with second.download_slot():
            entered.set()

    with ThreadPoolExecutor(1) as pool:
        with first.download_slot():
            pending = pool.submit(waiting)
            assert ready.wait(2)
            assert not entered.wait(0.25)
        pending.result(timeout=3)
        assert entered.is_set()


def test_discovery_offline_requires_existing_manifest(root, monkeypatch):
    store = Store(root)
    rev = "9" * 40
    save(root / "manifests/head.json", {"sha": rev, "checked": 0})

    def offline(*args):
        raise SourceError("offline")

    monkeypatch.setattr(store, "request", offline)
    with pytest.raises(SourceError):
        discover(store)
    save(root / "manifests" / (rev + ".json"), {"some": "data"})
    assert discover(store) == rev
    with pytest.raises(SourceError):
        discover(store, force=True)


def test_disabled_source(root, monkeypatch):
    monkeypatch.setenv("GRID_DISABLED", "1")
    with pytest.raises(PermissionError):
        Store(root)


def test_temporary_cleanup_is_scoped(root):
    s = Store(root, limits={"temporary": 100})
    other = root / "temporary" / "unrelated"
    other.write_bytes(bytes(150))
    s.trim("temporary", 15)
    assert other.stat().st_size == 150
