import uuid
from contextlib import contextmanager

import pytest
from fastapi import HTTPException

from backend import sync
from backend.auth import transaction


@pytest.fixture
def isolated(monkeypatch):
    monkeypatch.setattr(sync.settings, "sync_destination", "preview")
    monkeypatch.setenv("SYNC_SIGNING_SECRET", uuid.uuid4().hex)
    with transaction() as db, db.connection.transaction(force_rollback=True):

        @contextmanager
        def nested():
            with db.connection.transaction():
                yield db

        monkeypatch.setattr(sync, "transaction", nested)
        db.execute("DELETE FROM private.sync_records")
        db.execute("DELETE FROM private.sync_outbox")
        src = db.execute("SELECT revision,payload FROM private.sample").fetchone()
        items = [sync.cache.summary(x) for x in src["payload"][:2]]
        sync.enqueue(db, src["revision"], items)
        yield db, src["revision"], items


def test_offline_lost_ack_and_retry(isolated):
    db, version, items = isolated

    def offline(*args):
        raise OSError

    assert sync.drain(offline)["accepted"] == 0
    assert sync.status()["states"] == [
        {"processing": "Complete", "synchronization": "Failed", "results": 2}
    ]
    db.execute("UPDATE private.sync_outbox SET due=now()")

    def interrupted(body, headers):
        answer = sync.receive(body, headers)
        if answer["accepted"]:
            raise OSError
        return answer

    assert sync.drain(interrupted)["accepted"] == 0
    db.execute("UPDATE private.sync_outbox SET due=now()")
    retry = sync.drain(sync.receive)
    assert retry["accepted"] == 2 and retry["uploaded"] == 0
    sync.enqueue(db, version, items)
    assert sync.drain(sync.receive)["claimed"] == 0
    assert sync.result(items[0]["id"])["payload"] == items[0]
    db.execute("UPDATE private.sync_outbox SET expires=now()")
    sync.claim()
    assert sync.status()["states"][0]["synchronization"] == "Expired"
    db.execute("UPDATE private.analysis_cache_entries SET expires=now()")
    with pytest.raises(HTTPException):
        sync.result(items[0]["id"])


def test_invalid_payloads(isolated, monkeypatch):
    db, version, items = isolated
    packets = [sync.packet(version, x) for x in items]
    for field, value in (
        ("raw", True),
        ("source", "starter"),
        ("policy", "old"),
        ("version", "0" * 64),
        ("result", {**items[0], "rounds": 1}),
        ("result", {**items[0], "positions": []}),
    ):
        with pytest.raises(HTTPException):
            sync.receive(*sync.envelope("upsert", [packets[1], {**packets[0], field: value}]))
        assert not db.execute("SELECT 1 FROM private.sync_records").fetchall()
    body, headers = sync.envelope("upsert", packets)
    for invalid, status in ((body + b" ", 403), (b"*" * 20000, 413)):
        with pytest.raises(HTTPException) as e:
            sync.receive(invalid, headers)
        assert e.value.status_code == status
    assert len(sync.receive(body, headers)["accepted"]) == 2
    with pytest.raises(HTTPException) as e:
        sync.receive(body, headers)
    assert e.value.status_code == 409
    monkeypatch.setitem(sync.cache.POLICY, "vct_summary", (False,) * 7)
    assert sync.drain(sync.receive)["claimed"] == 0
    with pytest.raises(HTTPException):
        sync.result(items[1]["id"])


def test_independent_delivery_and_acknowledgement(isolated, monkeypatch):
    db, version, items = isolated
    monkeypatch.setenv("WORKER_PREVIEW_ORIGIN", "https://protected.example.org")
    monkeypatch.setenv("WORKER_PRODUCTION_ORIGIN", "https://app.example.org")
    monkeypatch.setenv("SYNC_ENABLED", "1")
    monkeypatch.setenv("SYNC_PREVIEW_PROTECTION", "preview-only")
    monkeypatch.setenv("SYNC_PRODUCTION_SIGNING_SECRET", sync.os.environ["SYNC_SIGNING_SECRET"])
    preview = sync.envelope("upsert", [sync.packet(version, items[0])])
    monkeypatch.setattr(sync.settings, "sync_destination", "production")
    db.execute("SELECT set_config('match.sync_destination','production',true)")
    assert not sync.claim()[1]
    for headers in [preview[1], {**preview[1], "x-sync-environment": "production"}]:
        with pytest.raises(HTTPException) as e:
            sync.receive(preview[0], headers)
        assert e.value.status_code == 403
    sync.enqueue(db, version, items)

    def delivery(url, *, content, headers, timeout, follow_redirects):
        assert url == "https://app.example.org" + sync.PATH
        assert "x-vercel-protection-bypass" not in headers
        assert not follow_redirects
        return sync.httpx.Response(
            200, request=sync.httpx.Request("POST", url), json=sync.receive(content, headers)
        )

    monkeypatch.setattr(sync.httpx, "post", delivery)
    assert sync.drain()["accepted"] == 2
    assert not sync.claim()[1]
    db.execute("SELECT set_config('match.sync_destination','preview',true)")
    monkeypatch.setattr(sync.settings, "sync_destination", "preview")
    assert len(sync.claim()[1]) == 2
