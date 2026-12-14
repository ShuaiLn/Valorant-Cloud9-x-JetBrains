import uuid
from concurrent.futures import ThreadPoolExecutor

import pytest
from fastapi.testclient import TestClient

from backend import jobs
from backend.advanced import LABELS, actions
from backend.app import app
from backend.auth import issue, transaction
from backend.config import settings
from backend.scopes import vct_rows


@pytest.fixture
def visitors():
    assert settings.local
    users = [issue() for _ in range(3)]
    clients = []
    try:
        for uid, code in users:
            c = TestClient(
                app, base_url="https://localhost/api/v1/", headers={"Origin": settings.origin}
            )
            assert c.post("auth/access-code", json={"code": code}).status_code == 200
            clients.append(c)
        yield clients
    finally:
        with transaction() as db:
            for uid, code in users:
                db.execute("DELETE FROM private.codes WHERE id=%s", (uid,))


def selection(c, partial=False):
    q = {
        "teams": ["vct:" + name for name in vct_rows()[0]["names"]],
        "modules": ["Results", "Verified VOD Index"] if partial else ["Round Outcomes"],
        "n": 3,
    }
    scope = c.post("scopes/resolve", json=q).json()
    return {"scope_id": scope["id"], "request_key": str(uuid.uuid4())}


def test_interruption_and_partial(visitors):
    c, other, _ = visitors
    body = selection(c, True)
    assert other.post("jobs", json=body).status_code == 404
    with ThreadPoolExecutor(3) as pool:
        ids = {r.json()["id"] for r in pool.map(lambda _: c.post("jobs", json=body), range(3))}
    assert len(ids) == 1
    jid = ids.pop()
    path = "jobs/" + jid
    assert other.get(path).status_code == 404
    assert jobs.execute()
    first = c.get(path).json()
    assert first["completed"] == 1 and first["scope_id"] == body["scope_id"]
    assert "percentage" not in first
    stale = jobs.claim()
    with transaction() as db:
        db.execute("UPDATE private.jobs SET lease=now()-interval '1 second' WHERE id=%s", (jid,))
    assert jobs.execute()
    assert not jobs.finish(stale, None, {})
    while jobs.execute():
        pass
    last = c.get(path).json()
    assert last["state"] == "PARTIALLY_COMPLETED" and last["completed"] == last["total"]
    assert last["matches"][0] == first["matches"][0]
    assert last["matches"][0]["result"]["maps"][0]["rounds"] > 0
    assert last["actions"] == ["retry"]


def test_cancel_retry_and_concurrency(visitors):
    paths = []
    for c in visitors:
        for _ in range(2):
            b = selection(c)
            paths.append("jobs/" + c.post("jobs", json=b).json()["id"])
    jobs1, jobs2 = jobs.claim(), jobs.claim()
    assert jobs1["owner"] != jobs2["owner"] and jobs.claim() is None
    path = paths[0]
    c = visitors[0]
    assert c.post(path + "/cancel").json()["state"] == "CANCELLED"
    assert not jobs.finish(jobs1, None, {})
    assert c.post(path + "/retry").status_code == 200
    assert c.post(path + "/retry").status_code == 409
    assert visitors[1].post(path + "/cancel").status_code == 404


def test_failed_step_keeps_success(visitors, monkeypatch):
    c = visitors[0]
    path = "jobs/" + c.post("jobs", json=selection(c)).json()["id"]
    real = jobs.compute

    def broken(job, m):
        if job["step"] == 0:
            raise ValueError
        return real(job, m)

    monkeypatch.setattr(jobs, "compute", broken)
    for _ in range(3):
        assert jobs.execute()
        with transaction() as db:
            db.execute("UPDATE private.jobs SET due=now() WHERE id=%s", (path[5:],))
    while jobs.execute():
        pass
    last = c.get(path).json()
    assert len(last["retries"]) == 3 and last["state"] == "PARTIALLY_COMPLETED"
    assert last["matches"][0]["state"] == "FAILED" and last["matches"][1]["result"]
    monkeypatch.setattr(jobs, "compute", real)
    assert c.post(path + "/retry").status_code == 200
    assert jobs.execute()
    assert c.get(path).json()["state"] == "COMPLETED"
    assert all(label and actions(state) is not None for state, label in LABELS.items())


def test_short_sample_does_not_claim_full_analysis(visitors):
    c = visitors[0]
    q = {"teams": ["vct:Paper Rex"], "modules": ["Results"], "n": 3}
    scope = c.post("scopes/resolve", json=q).json()
    job = c.post("jobs", json={"scope_id": scope["id"], "request_key": str(uuid.uuid4())}).json()
    assert jobs.execute()
    saved = c.get("jobs/" + job["id"]).json()
    assert saved["state"] == "PARTIALLY_COMPLETED" and saved["samples"][0]["selected"] == 1
    assert saved["samples"][0]["requested"] == 3 and saved["actions"] == []
    assert c.post("jobs/" + job["id"] + "/retry").status_code == 409
