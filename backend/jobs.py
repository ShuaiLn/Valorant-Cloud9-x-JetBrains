"""Two bounded, fenced steps for the non-production VCT workload."""

import hashlib
import hmac
import threading
import time
import uuid
from datetime import datetime
from typing import Annotated

import httpx
import orjson
from fastapi import APIRouter, Depends, HTTPException, Query, Request
from psycopg.types.json import Jsonb
from pydantic import BaseModel, ConfigDict

from analytics.windows import window

from .auth import digest, transaction, visitor
from .config import settings
from .metrics import audit, measurement

router = APIRouter()
wake = threading.Event()
Owner = Annotated[uuid.UUID, Depends(visitor)]


class Submission(BaseModel):
    model_config = ConfigDict(extra="forbid")
    request_key: uuid.UUID


def dispatch():
    # Always a separate transaction after the durable write. Recovery can retry this signal.
    try:
        with transaction() as db:
            db.execute("SELECT private.dispatch_pending_jobs()")
    except Exception:  # noqa: BLE001 - Sanitize worker failures and preserve recovery.
        audit("unavailable")
    if settings.local:
        wake.set()


@router.post("/jobs", status_code=202)
def submit(body: Submission, owner: Owner):
    with transaction(owner) as db:
        row = db.execute(
            """INSERT INTO private.jobs AS j(owner,request_key,source_version)
            SELECT %s,%s,revision FROM private.sample
            ON CONFLICT(owner,request_key) DO UPDATE SET request_key=excluded.request_key
            RETURNING id,state,created""",
            (owner, body.request_key),
        ).fetchone()
        if not row:
            raise HTTPException(503, "Reference sample unavailable")
    if row["state"] == "QUEUED":
        dispatch()
    return row


def claim():
    with transaction() as db:
        db.execute("SELECT pg_advisory_xact_lock(420002)")
        db.execute("""UPDATE private.jobs SET state='FAILED',token=NULL,lease=NULL,changed=clock_timestamp(),
                    failure='lease expired' WHERE state='PROCESSING' AND lease<now() AND attempts>=3""")
        count = db.execute(
            """SELECT count(*) n FROM private.jobs WHERE state='PROCESSING' AND lease>=now()"""
        ).fetchone()
        if count["n"] >= 2:
            return None
        return db.execute("""WITH candidate AS (
          SELECT id FROM private.jobs j WHERE attempts<3 AND
          ((state IN ('QUEUED','WAITING_RETRY') AND due<=now()) OR (state='PROCESSING' AND lease<now()))
          AND NOT EXISTS (SELECT 1 FROM private.jobs other WHERE other.owner=j.owner
                       AND other.state='PROCESSING' AND other.lease>=now())
          ORDER BY created FOR UPDATE SKIP LOCKED LIMIT 1)
          UPDATE private.jobs j SET state='PROCESSING',attempts=attempts+1,token=gen_random_uuid(),
            lease=now()+interval '150 seconds',changed=clock_timestamp()
          FROM candidate WHERE j.id=candidate.id RETURNING j.*""").fetchone()


def heartbeat(job, stop):
    while not stop.wait(15):
        with transaction() as db:
            if not db.execute(
                """UPDATE private.jobs SET lease=now()+interval '150 seconds'
                    WHERE id=%s AND token=%s AND lease>=now()""",
                (job["id"], job["token"]),
            ).rowcount:
                return


def load_sample(job):
    with transaction() as db:
        data = db.execute(
            "SELECT payload FROM private.sample WHERE revision=%s", (job["source_version"],)
        ).fetchone()
    if not data:
        raise ValueError("Version unavailable")
    return data["payload"]


def provider_version(m):
    with httpx.Client(timeout=10) as client:
        r = client.get("https://valorant-api.com/v1/version")
        r.raise_for_status()
        m["bytes"] = len(r.content)
        version = r.json()["data"]["manifestId"]
        if not isinstance(version, str) or not 1 <= len(version) <= 128:
            raise ValueError("Bad version")
        return version


def compute(job, m):
    if job["step"] == 0:
        sample = load_sample(job)
        return {
            "catalog_version": provider_version(m),
            "version": job["source_version"],
            "matches": [
                {
                    "id": x["id"],
                    "ms": x["ms"],
                    "teams": x["teams"],
                    "rounds": len(x["rounds"]),
                    "wins": [sum(r[3] == i for r in x["rounds"]) for i in (0, 1)],
                }
                for x in sample
            ],
        }
    checkpoint = job["checkpoint"]
    if not checkpoint or checkpoint["version"] != job["source_version"]:
        raise ValueError("Invalid checkpoint")
    return {
        **checkpoint,
        "rounds": sum(x["rounds"] for x in checkpoint["matches"]),
        "algorithm": "vct-1",
    }


def finish(job, value, m):
    with transaction() as db:
        if not db.execute(
            """SELECT id FROM private.jobs WHERE id=%s AND state='PROCESSING'
            AND token=%s AND lease>=now() FOR UPDATE""",
            (job["id"], job["token"]),
        ).fetchone():
            return False
        db.execute(
            """INSERT INTO private.usage(job,attempt,cpu,elapsed,peak,downloaded)
            VALUES(%s,%s,%s,%s,%s,%s)""",
            (job["id"], job["attempts"], m["cpu_s"], m["elapsed_s"], m["rss_bytes"], m["bytes"]),
        )
        if value is None:
            db.execute(
                """UPDATE private.jobs SET state=CASE WHEN attempts>=3 THEN 'FAILED' ELSE 'WAITING_RETRY' END,
                due=now()+attempts*interval '5 seconds',token=NULL,lease=NULL,changed=clock_timestamp(),
                failure='step unavailable' WHERE id=%s""",
                (job["id"],),
            )
        elif job["step"] == 0:
            db.execute(
                """UPDATE private.jobs SET checkpoint=%s,token=NULL,lease=NULL,step=1,
                state='QUEUED',changed=clock_timestamp(),failure=NULL WHERE id=%s""",
                (Jsonb(value), job["id"]),
            )
        else:
            key = hashlib.sha256(orjson.dumps(value, option=orjson.OPT_SORT_KEYS)).hexdigest()
            db.execute(
                "INSERT INTO private.results(digest,payload) VALUES(%s,%s) ON CONFLICT DO NOTHING",
                (key, Jsonb(value)),
            )
            db.execute(
                """UPDATE private.jobs SET state='COMPLETED',token=NULL,lease=NULL,
                result=%s,checkpoint=NULL,changed=clock_timestamp(),failure=NULL WHERE id=%s""",
                (key, job["id"]),
            )
    return True


def execute():
    job = claim()
    if job is None:
        return False
    stop = threading.Event()
    th = threading.Thread(target=heartbeat, args=(job, stop), daemon=True)
    th.start()
    try:
        with measurement() as m:
            try:
                value = compute(job, m)
            except Exception:  # noqa: BLE001 - Sanitize worker failures and preserve recovery.
                value = None
                audit("failed")
        if m["elapsed_s"] >= 45 or m["rss_bytes"] >= 850 * 2**20:
            value = None
        committed = finish(job, value, m)
        if committed and value is not None:
            dispatch()
        return committed
    finally:
        stop.set()
        th.join(1)


def scheduler(stop):
    while not stop.is_set():
        wake.clear()
        delay = 60
        try:
            while not stop.is_set() and execute():
                pass
            with transaction() as db:
                due = db.execute("""SELECT extract(epoch FROM min(due)-now()) seconds
                  FROM private.jobs WHERE state='WAITING_RETRY'""").fetchone()["seconds"]
                if due is not None:
                    delay = max(0.25, min(60, float(due)))
        except Exception:  # noqa: BLE001 - Sanitize worker failures and preserve recovery.
            audit("failed")
        wake.wait(delay)


@router.post("/internal/jobs/dispatch")
def internal(request: Request):
    ts = request.headers.get("x-dispatch-time", "")
    ident = request.headers.get("x-dispatch-id", "")
    signature = request.headers.get("x-dispatch-signature", "")
    try:
        valid = (
            len(ts) <= 12
            and abs(int(ts) - time.time()) <= 60
            and str(uuid.UUID(ident)) == ident
            and hmac.compare_digest(signature, digest(ts + "." + ident, "DISPATCH_SIGNING_SECRET"))
        )
    except (ValueError, TypeError):
        valid = False
    if not valid:
        raise HTTPException(401)
    with transaction() as db:
        db.execute("DELETE FROM private.dispatches WHERE received<now()-interval '5 minutes'")
        if not db.execute(
            "INSERT INTO private.dispatches(id) VALUES(%s) ON CONFLICT DO NOTHING", (ident,)
        ).rowcount:
            raise HTTPException(409)
    return {"processed": execute()}


@router.get("/jobs/updates")
def updates(owner: Owner, since: datetime | None = None):
    with transaction(owner) as db:
        rows = db.execute(
            """SELECT j.id,j.state,j.changed,j.step,j.attempts,j.failure,
             r.payload AS result FROM private.jobs j LEFT JOIN private.results r ON r.digest=j.result
             WHERE j.owner=%s AND (%s::timestamptz IS NULL OR j.changed>%s) ORDER BY changed DESC LIMIT 50""",
            (owner, since, since),
        ).fetchall()
    return {"jobs": rows[::-1], "since": rows[0]["changed"] if rows else since}


@router.get("/jobs/{jid}/replay")
def reference(jid: uuid.UUID, start: int, end: int, owner: Owner, cursor: int = Query(default=0, ge=0)):
    if not 0 <= end - start <= 31 * 86400000:
        raise HTTPException(422)
    with transaction(owner) as db:
        row = db.execute(
            """SELECT r.payload FROM private.jobs j JOIN private.results r ON j.result=r.digest
                       WHERE j.owner=%s AND j.id=%s""",
            (owner, jid),
        ).fetchone()
    if row is None:
        raise HTTPException(404)
    return {
        **window(row["payload"]["matches"], start, end, cursor, 5),
        "resolution": "series start",
        "source": "VCT Reference",
    }
