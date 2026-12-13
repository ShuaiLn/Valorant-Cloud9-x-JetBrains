import threading
import time
import uuid
from concurrent.futures import ThreadPoolExecutor

import pytest
from fastapi.testclient import TestClient

from analytics.windows import window
from backend import jobs
from backend.app import app
from backend.auth import digest, issue, transaction
from backend.config import settings


@pytest.fixture
def accounts():
    assert settings.local
    codes = [issue(), issue()]
    try:
        yield codes
    finally:
        with transaction() as db:
            for owner, _ in codes:
                db.execute("DELETE FROM private.codes WHERE id=%s", (owner,))


def client(code):
    c = TestClient(app, base_url="https://127.0.0.1", headers={"Origin": settings.origin})
    r = c.post("/api/v1/auth/access-code", json={"code": code})
    assert (
        r.status_code == 200
        and "HttpOnly" in r.headers["set-cookie"]
        and "Secure" in r.headers["set-cookie"]
    )
    return c


def test_queue(accounts, monkeypatch):
    (a, ac), (b, bc) = accounts
    c = client(ac)
    other = client(bc)
    assert (
        c.post(
            "/api/v1/jobs",
            headers={"origin": "https://example.com"},
            json={"request_key": str(uuid.uuid4())},
        ).status_code
        == 403
    )
    key = str(uuid.uuid4())

    def post(_):
        return c.post("/api/v1/jobs", json={"request_key": key})

    with ThreadPoolExecutor(4) as pool:
        requests = list(pool.map(post, range(4)))
    assert all(r.status_code == 202 for r in requests)
    ids = {r.json()["id"] for r in requests}
    assert len(ids) == 1
    jid = ids.pop()
    c.close()
    with transaction(b) as db:
        assert not db.execute("SELECT 1 FROM private.jobs WHERE id=%s", (jid,)).fetchone()
    assert other.get("/api/v1/jobs/updates").json()["jobs"] == []
    with ThreadPoolExecutor(3) as pool:
        claims = list(pool.map(lambda _: jobs.claim(), range(3)))
    assert sum(x is not None for x in claims) == 1
    stale = next(x for x in claims if x)
    assert stale["owner"] == a
    with transaction() as db:
        db.execute("UPDATE private.jobs SET lease=now()-interval '1 second' WHERE id=%s", (jid,))
    monkeypatch.setattr(jobs, "provider_version", lambda m: "fixture")
    assert jobs.execute()
    assert not jobs.finish(stale, None, {})
    with transaction(a) as db:
        row = db.execute("SELECT * FROM private.jobs WHERE id=%s", (jid,)).fetchone()
        assert row["state"] == "QUEUED" and row["checkpoint"]["matches"] and row["step"] == 1

    def no_repeat(m):
        raise AssertionError("Provider step repeated")

    monkeypatch.setattr(jobs, "provider_version", no_repeat)
    assert jobs.execute()
    again = client(ac)
    result = again.get("/api/v1/jobs/updates").json()
    assert result["jobs"][0]["state"] == "COMPLETED"
    assert again.get("/api/v1/jobs/updates", params={"since": result["since"]}).json()["jobs"] == []
    center = result["jobs"][0]["result"]["matches"][0]["ms"]
    path = f"/api/v1/jobs/{jid}/replay?start={center - 86400000}&end={center}"
    assert again.get(path).json()["observations"]
    assert other.get(path).status_code == 404
    with transaction() as db:
        db.execute("UPDATE private.codes SET revoked=true WHERE id=%s", (a,))
    assert again.get("/api/v1/jobs/updates").status_code == 401


def test_signature(monkeypatch):
    monkeypatch.setattr(jobs, "execute", lambda: False)
    c = TestClient(app)
    path = "/api/v1/internal/jobs/dispatch"
    assert c.post(path).status_code == 401

    def signed(t):
        n = str(uuid.uuid4())
        return {
            "X-Dispatch-Id": n,
            "X-Dispatch-Time": str(t),
            "X-Dispatch-Signature": digest(f"{t}.{n}", "DISPATCH_SIGNING_SECRET"),
        }

    assert c.post(path, headers=signed(int(time.time()) - 120)).status_code == 401
    headers = signed(int(time.time()))
    assert c.post(path, headers=headers).status_code == 200
    assert c.post(path, headers=headers).status_code == 409
    assert c.get("/api/v1/teams").status_code == 401


def test_paged_window():
    rows = [{"ms": i // 2, "sequence": i} for i in range(250)]
    page = window(rows[::-1], 5, 65)
    assert page["next"] == 100 and page["observations"][0]["sequence"] == 10
    assert len(window(rows, 5, 65, page["next"])["observations"]) == 22


def test_worker_recovers_pending_and_retries(accounts, monkeypatch):
    (owner, code), _ = accounts
    calls = []

    def transient(metrics):
        calls.append(1)
        if len(calls) == 1:
            raise RuntimeError("offline")
        return "fixture"

    monkeypatch.setattr(jobs, "provider_version", transient)
    monkeypatch.setattr(jobs, "dispatch", lambda: None)
    c = client(code)
    assert c.post("/api/v1/jobs", json={"request_key": str(uuid.uuid4())}).status_code == 202
    c.close()
    stop = threading.Event()
    t = threading.Thread(target=jobs.scheduler, args=(stop,))
    t.start()
    try:
        for _ in range(100):
            time.sleep(0.1)
            with transaction(owner) as db:
                state = db.execute("SELECT state FROM private.jobs WHERE owner=%s", (owner,)).fetchone()[
                    "state"
                ]
                if state == "COMPLETED":
                    break
        assert state == "COMPLETED" and len(calls) == 2
    finally:
        stop.set()
        jobs.wake.set()
        t.join(2)
