from concurrent.futures import ThreadPoolExecutor
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient

from backend import jobs
from backend.app import app
from backend.auth import issue, transaction
from backend.config import settings


@pytest.fixture
def users():
    assert settings.local
    principals = [issue(), issue()]
    try:
        clients = []
        for _, code in principals:
            c = TestClient(
                app, base_url="https://localhost/api/v1/", headers={"Origin": settings.origin}
            )
            assert c.post("auth/access-code", json={"code": code}).status_code == 200
            clients.append(c)
        yield principals[0][0], *clients
    finally:
        with transaction() as db:
            for owner, _ in principals:
                db.execute("DELETE FROM private.codes WHERE id=%s", (owner,))


def test_receipts_and_isolation(users, monkeypatch):
    _owner, c, other = users
    monkeypatch.setattr(jobs, "provider_version", lambda m: "test")
    jid = c.post("jobs", json={"request_key": str(uuid4())}).json()["id"]
    cursor = c.get("jobs/updates").json()["since"]
    assert jobs.execute() and jobs.execute()
    delta = c.get("jobs/updates", params={"since": cursor}).json()
    assert len(delta["jobs"]) == 1 and len(delta["notifications"]) == 1 and delta["unread"] == 1
    notice = delta["notifications"][0]
    assert notice["job"] == jid and not notice["seen"]
    assert other.get("notifications").json()["notifications"] == []
    body = {"ids": [notice["id"]]}
    assert other.post("notifications/read", json=body).json()["accepted"] == []
    with ThreadPoolExecutor(3) as pool:
        receipts = list(
            pool.map(
                lambda _: c.post("notifications/read", json={**body, "announce": True}).json()[
                    "accepted"
                ],
                range(3),
            )
        )
    assert sum(len(r) for r in receipts) == 1
    assert c.post("notifications/read", json=body).json()["accepted"] == body["ids"]
    assert not c.post("notifications/read", json=body).json()["accepted"]
    patch = c.get("jobs/updates", params={"since": delta["since"]}).json()
    assert patch["unread"] == 0 and patch["notifications"][0]["seen"] and patch["jobs"] == []
    assert c.get("notifications").json()["notifications"][0]["seen"]
    assert not c.get("jobs/updates", params={"since": patch["since"]}).json()["notifications"]


def test_page_boundary_and_transaction(users):
    owner, c, _other = users
    with transaction(owner) as db:
        db.execute(
            """INSERT INTO private.jobs(owner,request_key,source_version)
          SELECT %s,gen_random_uuid(),'test' FROM generate_series(1,55)""",
            (owner,),
        )
        db.execute("UPDATE private.jobs SET state='CANCELLED',changed=now() WHERE owner=%s", (owner,))
    data = c.get("jobs/updates?since=0").json()
    assert len(data["jobs"]) == 50 and data["more"]
    more = c.get("jobs/updates", params={"since": data["since"]}).json()
    assert len(more["jobs"]) == 5 and not more["more"] and more["unread"] == 55
    first = c.get("notifications").json()
    assert len(c.get("notifications", params={"before": first["next"]}).json()["notifications"]) == 5
    assert c.get("jobs/updates?since=invalid").status_code == 422
    assert c.get("jobs/updates?since=2000-01-01T00:00:00Z").status_code == 200
    with pytest.raises(RuntimeError), transaction(owner) as db:
        db.execute("UPDATE private.jobs SET state='QUEUED',changed=now() WHERE owner=%s", (owner,))
        db.execute("UPDATE private.jobs SET state='FAILED',changed=now() WHERE owner=%s", (owner,))
        raise RuntimeError
    assert c.get("jobs/updates").json()["unread"] == 55
