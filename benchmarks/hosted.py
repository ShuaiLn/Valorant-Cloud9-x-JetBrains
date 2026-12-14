"""Run the signed Phase 0 checks against the fixed, non-production origin only."""

import hashlib
import hmac
import json
import os
import subprocess
import sys
import time
import uuid
from datetime import UTC, datetime

import httpx
import psycopg
from psycopg.rows import dict_row

from scripts.preview import ORIGIN, ROOT, load_preview, protection


def signed(prefix="", age=0):
    ts = str(int(time.time()) - age)
    nonce = str(uuid.uuid4())
    msg = f"{prefix}{ts}.{nonce}"
    return {
        "X-Dispatch-Time": ts,
        "X-Dispatch-Id": nonce,
        "X-Dispatch-Signature": hmac.new(
            os.environ["DISPATCH_SIGNING_SECRET"].encode(), msg.encode(), hashlib.sha256
        ).hexdigest(),
    }


def database():
    return psycopg.connect(
        os.environ["DIRECT_DATABASE_URL"], connect_timeout=10, autocommit=True, row_factory=dict_row
    )


def client():
    return httpx.Client(
        base_url=ORIGIN,
        timeout=40,
        follow_redirects=False,
        headers={"x-vercel-protection-bypass": protection(), "origin": ORIGIN},
    )


def save(label, result):
    name = ROOT / "benchmarks" / f"hosted-{label}-{time.time_ns()}.json"
    result.update(
        classification="MEASURED_PREVIEW", recorded=datetime.now(UTC).isoformat(), origin=ORIGIN
    )
    with name.open("x") as f:
        json.dump(result, f, default=str, indent=2)
    print(name.name, flush=True)


def check():
    with client() as c:
        assert c.get("/api/v1/health").json() == {"status": "ready"}
        assert c.get("/api/v1/auth/session").status_code == 401
        assert c.get("/api/v1/teams").status_code == 404
        path = "/api/v1/internal/jobs/dispatch"
        assert c.post(path).status_code == 401
        assert c.post(path, headers=signed(age=180)).status_code == 401
        headers = signed()
        assert c.post(path, headers=headers).json() == {"processed": False}
        assert c.post(path, headers=headers).status_code == 409
        inventory = c.post(
            "/api/v1/internal/preview/measure?inventory=true", headers=signed("inventory.")
        ).json()
        assert inventory["dependency_inside"] and not inventory["restricted"]
        assert 0 < inventory["unpacked_bytes"] < 500_000_000
        print(inventory, flush=True)
        assert (
            c.post(
                "/api/v1/auth/access-code", json={"code": os.environ["MATCH_PREVIEW_CODE"]}
            ).status_code
            == 200
        )
        updates = c.get("/api/v1/jobs/updates").json()
        own = next(
            row for row in reversed(updates["jobs"]) if row.get("result") and row["state"] == "COMPLETED"
        )
        assert own["state"] == "COMPLETED"
        anchor = own["result"]["matches"][0]["ms"]
        window = "/api/v1/jobs/" + own["id"] + "/replay"
        params = {"start": anchor - 604800000, "end": anchor}
        first = c.get(window, params=params).json()
        assert all(params["start"] <= m["ms"] <= anchor for m in first["observations"])
        assert c.get(window, params={"start": 0, "end": 32 * 86400000}).status_code == 422
        if first["next"]:
            second = c.get(window, params={**params, "cursor": first["next"]}).json()
            assert not {x["id"] for x in first["observations"]} & {
                x["id"] for x in second["observations"]
            }
        entry = first["observations"][0]
        offset = 0
        records = []
        while offset is not None:
            page = c.get(
                "/api/v1/jobs/" + own["id"] + "/rounds", params={"series": entry["id"], "cursor": offset}
            ).json()
            records.extend(page["items"])
            offset = page["next"]
        assert len(records) == entry["rounds"] and len({(r[0], r[2]) for r in records}) == len(records)
        assert c.post("/api/v1/auth/logout", json={}).status_code == 200
        assert c.get(window, params=params).status_code == 401
        other = secrets_for_test()
        assert c.post("/api/v1/auth/access-code", json={"code": other}).status_code == 200
        assert c.get("/api/v1/jobs/updates").json()["jobs"] == []
        assert c.get(window, params=params).status_code == 404
        assert (
            c.get("/api/v1/jobs/" + own["id"] + "/rounds", params={"series": entry["id"]}).status_code
            == 404
        )
        c.post("/api/v1/auth/logout", json={}).raise_for_status()
        save(
            "checks",
            {
                "inventory": inventory,
                "rounds": len(records),
                "first_window": len(first["observations"]),
                "cursor": first["next"],
                "unauthenticated": 401,
                "duplicate_nonce": 409,
                "other_owner": 404,
            },
        )


def secrets_for_test():
    import secrets

    value = secrets.token_urlsafe(24)
    code_digest = hmac.new(
        os.environ["ACCESS_CODE_PEPPER"].encode(), value.encode(), hashlib.sha256
    ).hexdigest()
    with database() as db:
        db.execute(
            "INSERT INTO private.codes(digest,expires) VALUES(%s,now()+interval '1 hour')",
            (code_digest,),
        )
    return value


def recovery():
    # One committed job, one deliberately rolled-back signal. No service-wide disruption.
    from backend.jobs import compute, finish
    from backend.metrics import measurement

    secret = secrets_for_test()
    owner_hash = hmac.new(
        os.environ["ACCESS_CODE_PEPPER"].encode(), secret.encode(), hashlib.sha256
    ).hexdigest()
    with database() as db:
        assert not db.execute(
            "SELECT 1 FROM private.jobs WHERE state NOT IN ('COMPLETED','FAILED','CANCELLED','PARTIALLY_COMPLETED')"
        ).fetchone()
        owner = db.execute("SELECT id FROM private.codes WHERE digest=%s", (owner_hash,)).fetchone()[
            "id"
        ]
        job = db.execute(
            """INSERT INTO private.jobs(owner,request_key,source_version,due)
            SELECT %s,gen_random_uuid(),revision,date_trunc('minute',now())+interval '1 minute' FROM private.sample
            RETURNING *""",
            (owner,),
        ).fetchone()
        with db.transaction(force_rollback=True):
            db.execute("UPDATE private.jobs SET due=now() WHERE id=%s", (job["id"],))
            db.execute("SELECT private.dispatch_pending_jobs()")
            assert db.execute(
                "SELECT 1 FROM private.relay_tickets WHERE created>=transaction_timestamp()"
            ).fetchone()
        missed = wait_job(db, job)
        assert missed["attempts"] == 2
        # Commit a real first step with the application code, then expire only this test's second claim.
        stage = db.execute(
            """INSERT INTO private.jobs(owner,request_key,source_version,state,token,lease,attempts)
            SELECT %s,gen_random_uuid(),revision,'PROCESSING',gen_random_uuid(),now()+interval '150 seconds',1
            FROM private.sample RETURNING *""",
            (owner,),
        ).fetchone()
        with measurement() as m:
            value = compute(stage, m)
        with db.transaction():
            db.execute(
                "UPDATE private.jobs SET due=now()+interval '3 minutes' WHERE id=%s", (stage["id"],)
            )
        assert finish(stage, value, m)
        stale = db.execute(
            """UPDATE private.jobs SET state='PROCESSING',token=gen_random_uuid(),attempts=2,
            lease=now()-interval '1 second' WHERE id=%s AND step=1 AND checkpoint IS NOT NULL
            RETURNING *,clock_timestamp() AS expired""",
            (stage["id"],),
        ).fetchone()
        assert not finish(stale, None, {})
        expired = wait_job(db, stale)
        assert expired["attempts"] == 3
        assert expired["rounds"] == missed["rounds"] == 736
        assert expired["usage"] == [1, 3] and expired["downloads"][-1] == 0
        save(
            "recovery",
            {
                "missed": missed,
                "expired": expired,
                "stale_commit_rejected": True,
                "first_step": "local using preview DB and live provider",
                "resumed": "Vercel Preview",
            },
        )


def wait_job(db, job):
    started = time.monotonic()
    while time.monotonic() - started < 145:
        state = db.execute(
            """SELECT state,attempts,changed FROM private.jobs WHERE id=%s""", (job["id"],)
        ).fetchone()
        if state["state"] == "COMPLETED":
            break
        assert state["state"] != "FAILED"
        time.sleep(2)
    else:
        raise TimeoutError("Cron recovery timeout")
    basis = job.get("expired", job["created"])
    cron = db.execute(
        """SELECT start_time,end_time,status FROM cron.job_run_details d JOIN cron.job j USING(jobid)
            WHERE jobname='dispatch-pending-analysis' AND status='succeeded' AND start_time BETWEEN %s AND %s
            ORDER BY start_time LIMIT 1""",
        (basis, state["changed"]),
    ).fetchone()
    assert cron
    audit = db.execute(
        """SELECT array_agg(attempt ORDER BY attempt) AS usage,array_agg(downloaded ORDER BY attempt) AS downloads,
            sum(elapsed) AS wall_s,sum(cpu) AS cpu_s,max(peak) AS peak, max((payload->>'rounds')::int) AS rounds
            FROM private.usage u JOIN private.jobs j ON j.id=u.job JOIN private.results r ON r.digest=j.result
            WHERE u.job=%s""",
        (job["id"],),
    ).fetchone()
    result = {
        **state,
        **audit,
        "cron": cron,
        "start": basis,
        "elapsed_s": (state["changed"] - basis).total_seconds(),
    }
    print("Recovered", result, flush=True)
    return result


def browser():
    # The browser driver receives only its short-lived access code and origin-scoped automation header.
    env = {
        k: v
        for k, v in os.environ.items()
        if k.upper()
        in {
            "PATH",
            "SYSTEMROOT",
            "LOCALAPPDATA",
            "APPDATA",
            "USERPROFILE",
            "PROGRAMFILES",
            "PROGRAMFILES(X86)",
            "PROGRAMDATA",
            "TEMP",
            "TMP",
            "COMSPEC",
            "HOMEDRIVE",
            "HOMEPATH",
            "WINDIR",
            "PATHEXT",
            "PLAYWRIGHT_BROWSERS_PATH",
        }
    }
    env.update(
        MATCH_PREVIEW_CODE=os.environ["MATCH_PREVIEW_CODE"],
        MATCH_PREVIEW_ORIGIN=ORIGIN,
        MATCH_PREVIEW_PROTECTION=protection(),
    )
    p = subprocess.run(
        ["node", "frontend/preview.mjs"], env=env, stdout=subprocess.PIPE, check=True, timeout=160
    )
    result = json.loads(p.stdout)
    print({k: v for k, v in result.items() if k != "job_id"})
    with database() as db:
        row = db.execute(
            """SELECT state,created,changed,extract(epoch from changed-created) AS elapsed_s,
                  (SELECT count(*) FROM private.usage WHERE job=j.id) AS committed_steps
                  FROM private.jobs j WHERE id=%s""",
            (result["job_id"],),
        ).fetchone()
        assert row["committed_steps"] == 2 and row["state"] == "COMPLETED"
        assert float(row["elapsed_s"]) * 1000 > result["closed_ms"]
    save("browser", {**result, "db": row})


if __name__ == "__main__":
    load_preview(admin=True)
    {"check": check, "recovery": recovery, "browser": browser}[sys.argv[1]]()
