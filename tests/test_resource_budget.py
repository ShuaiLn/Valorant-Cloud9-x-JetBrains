import uuid
from concurrent.futures import ThreadPoolExecutor
from datetime import UTC, datetime

import pytest

from backend import jobs, resources
from backend.auth import issue, transaction
from backend.config import settings


@pytest.fixture
def ledger():
    assert settings.local
    owners = [issue()[0] for _ in range(2)]
    with transaction() as db:
        assert not db.execute("SELECT 1 FROM private.reservations").fetchone()
        row = resources.snapshot(db)
        db.execute(
            "UPDATE private.resource_month SET cpu=0,baseline=0,reported_cpu=NULL,cpu_limit=0.6 WHERE period=%s",
            (row["period"],),
        )
    try:
        yield owners
    finally:
        with transaction() as db:
            for owner in owners:
                db.execute("DELETE FROM private.codes WHERE id=%s", (owner,))
            fields = [
                k
                for k in row
                if k
                in (
                    "cpu",
                    "baseline",
                    "reported_cpu",
                    "reported_at",
                    "cpu_limit",
                    "elapsed",
                    "peak",
                    "downloaded",
                    "invocations",
                    "payload",
                    "reused",
                    "processed",
                )
            ]
            db.execute(
                "UPDATE private.resource_month SET "
                + ",".join(k + "=%s" for k in fields)
                + " WHERE period=%s",
                tuple(row[k] for k in fields) + (row["period"],),
            )


def submit(owner):
    return jobs.submit(jobs.Submission(request_key=uuid.uuid4()), owner)


def test_race_pause_and_release(ledger):
    with ThreadPoolExecutor(2) as pool:
        rows = list(pool.map(submit, ledger))
    assert sorted(r["state"] for r in rows) == ["PAUSED_BUDGET", "QUEUED"]
    assert resources.usage()["held"] == pytest.approx(0.4)
    idx = next(i for i, r in enumerate(rows) if r["state"] == "QUEUED")
    jobs.cancel(rows[idx]["id"], ledger[idx])
    job = jobs.claim()
    assert job["owner"] == ledger[1 - idx]
    assert resources.usage()["reservations"] == 1


def test_overrun(ledger):
    submit(ledger[0])
    job = jobs.claim()
    assert jobs.finish(
        job,
        {"version": job["source_version"]},
        {"cpu_s": 0.65, "elapsed_s": 1, "rss_bytes": 300, "bytes": 33},
    )
    row = jobs.detail(job["id"], ledger[0])
    assert row["state"] == "PAUSED_BUDGET" and row["step"] == 1 and "cpu" not in row
    assert resources.usage()["remaining"] == 0 and jobs.claim() is None
    resources.adjust(resources.Adjustment(cpu_limit=80))
    assert jobs.claim()["step"] == 1


def test_rollover_and_timeout(ledger):
    submit(ledger[0])
    with transaction() as db:
        db.execute("UPDATE private.reservations SET expires=now()-interval '1 second'")
        assert resources.snapshot(db)["held"] == 0
    assert jobs.claim()
    with transaction() as db:
        next_period = resources.month(datetime(2099, 1, 1, tzinfo=UTC))
        assert resources.snapshot(db, next_period)["remaining"] == 10080
        db.execute("DELETE FROM private.resource_month WHERE period=%s", (next_period,))


def test_reconciliation(ledger):
    with transaction() as db:
        db.execute("UPDATE private.resource_month SET cpu=15 WHERE period=%s", (resources.month(),))
    data = resources.adjust(resources.Adjustment(cpu_limit=10080, reported_cpu=41))
    assert data["remaining"] == 10039 and data["reserve"] == 4320
    for v, expected in zip(
        [69, 70, 85, 95, 96],
        [
            "Normal",
            "Prefer cached work",
            "Prioritize active work",
            "Prioritize active work",
            "Suspended",
        ],
        strict=True,
    ):
        assert resources.protection(v, 100) == expected


def test_storage_thresholds():
    assert [resources.storage_level(m * 1_000_000) for m in (299, 300, 350, 400, 500)] == [
        "Normal",
        "Warning",
        "Evict eligible cache",
        "Suspend growth",
        "Suspend growth",
    ]


def test_role_and_paused_ui(ledger):
    from fastapi.testclient import TestClient

    from backend.app import app

    c = TestClient(app, base_url="https://localhost", headers={"Origin": settings.origin})
    assert c.get("/api/v1/admin/resources").status_code == 401
    uid, code = issue()
    try:
        assert c.post("/api/v1/auth/access-code", json={"code": code}).status_code == 200
        assert c.get("/api/v1/admin/resources").status_code == 401
        assert c.patch("/api/v1/admin/resources", json={"cpu_limit": 0}).status_code == 401
        resources.adjust(resources.Adjustment(cpu_limit=0))
        result = c.post("/api/v1/jobs", json={"request_key": str(uuid.uuid4())}).json()
        assert result["state"] == "PAUSED_BUDGET"
        data = c.get("/api/v1/jobs/" + result["id"]).json()
        assert "capacity" in data["label"] and "remaining" not in data and "held" not in data
    finally:
        with transaction() as db:
            db.execute("DELETE FROM private.codes WHERE id=%s", (uid,))
