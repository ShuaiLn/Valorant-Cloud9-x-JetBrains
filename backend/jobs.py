"""Durable leased reference and scoped analysis jobs."""

import hashlib
import hmac
import threading
import time
import uuid
from typing import Annotated

import httpx
import orjson
from fastapi import APIRouter, Depends, HTTPException, Query, Request
from psycopg.types.json import Jsonb
from pydantic import BaseModel, ConfigDict

from analytics.windows import window

from . import advanced, resources
from .auth import digest, owner_live, owner_write, transaction, visitor
from .config import settings
from .metrics import audit, measurement
from .updates import updates

router = APIRouter()
wake = threading.Event()
Owner = Annotated[uuid.UUID, Depends(visitor)]


class Submission(BaseModel):
    model_config = ConfigDict(extra="forbid")
    request_key: uuid.UUID
    scope_id: uuid.UUID | None = None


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
    steps = advanced.plan(body.scope_id, owner) if body.scope_id else []
    with owner_write(owner) as db:
        row = db.execute(
            """INSERT INTO private.jobs AS j(owner,request_key,source_version,scope_id,restricted)
            SELECT %s,%s,coalesce(%s, (SELECT revision FROM private.sample)),%s,%s
            ON CONFLICT(environment,owner,request_key) DO NOTHING
            RETURNING id,state,created""",
            (
                owner,
                body.request_key,
                "observations-1" if steps else None,
                body.scope_id,
                any(s["source"] == "GRID Starter" for s in steps),
            ),
        ).fetchone()
        inserted = row is not None
        if inserted and steps:
            db.executemany(
                "INSERT INTO private.job_steps(job,seq,spec) VALUES (%s,%s,%s)",
                [(row["id"], n, Jsonb(spec)) for n, spec in enumerate(steps)],
            )
        if inserted:
            db.execute("SELECT set_config('match.internal','on',true)")
            if not resources.check(
                db, row["id"], len(steps) or 2, any(s["source"] == "GRID Starter" for s in steps)
            ):
                row["state"] = "PAUSED_BUDGET"
        if not inserted:
            row = db.execute(
                """SELECT id,state,created,scope_id FROM private.jobs
                               WHERE owner=%s AND request_key=%s""",
                (owner, body.request_key),
            ).fetchone()
        if not inserted and row and row.pop("scope_id") != body.scope_id:
            raise HTTPException(409, "Request key already used")
        if not row:
            raise HTTPException(503, "Reference sample unavailable")
    if inserted:
        dispatch()
    return row


def claim():
    with transaction() as db:
        db.execute("SELECT pg_advisory_xact_lock(420002)")
        for stale in db.execute("""SELECT * FROM private.jobs WHERE state='PROCESSING'
            AND lease<now() AND tries>=3 FOR UPDATE SKIP LOCKED""").fetchall():
            advanced.record_retry(db, stale, "Lease expired")
            resources.release(db, stale["id"])
            if stale["source_version"] == "coach-ai-1":
                from .coach_work import cancel as cancel_ai

                cancel_ai(db, stale["id"])
            if stale["scope_id"]:
                advanced.complete_step(db, stale, None)
            else:
                db.execute(
                    """UPDATE private.jobs SET state='FAILED',token=NULL,lease=NULL,
                    changed=clock_timestamp(),failure='Lease expired' WHERE id=%s""",
                    (stale["id"],),
                )
        job = db.execute("""WITH candidate AS (
          SELECT id FROM private.jobs j WHERE tries<3 AND
          ((state IN ('QUEUED','WAITING_RETRY','PAUSED_BUDGET') AND due<=now()) OR (state='PROCESSING' AND lease<now()))
          AND EXISTS (SELECT FROM private.codes c WHERE c.id=j.owner AND NOT c.revoked
                      AND c.expires>clock_timestamp())
          AND private.worker_slot(j.owner)
          ORDER BY created FOR UPDATE SKIP LOCKED LIMIT 1)
          UPDATE private.jobs j SET state='PROCESSING',attempts=attempts+1,tries=tries+1,token=gen_random_uuid(),
            lease=now()+interval '150 seconds',changed=clock_timestamp()
          FROM candidate WHERE j.id=candidate.id RETURNING j.*""").fetchone()

        if job:
            steps = resources.outstanding(db, job["id"], job["step"], job["scope_id"])
            if not resources.check(db, job["id"], steps, job["restricted"], job["attempts"] > 1):
                db.execute(
                    "UPDATE private.jobs SET attempts=attempts-1,tries=tries-1 WHERE id=%s", (job["id"],)
                )
                return None
            if job["failure"] == "Paused to protect capacity":
                db.execute("UPDATE private.jobs SET failure=NULL WHERE id=%s", (job["id"],))
        if job and job["tries"] > 1 and not job["failure"]:
            advanced.record_retry(db, job, "Lease expired")
        if job and job["scope_id"]:
            job["spec"] = db.execute(
                """UPDATE private.job_steps SET state='PROCESSING'
                WHERE job=%s AND seq=%s RETURNING spec""",
                (job["id"], job["step"]),
            ).fetchone()["spec"]
        return job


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
    if job.get("source_version") == "scenario-1":
        from .lab import compute as simulate
        return simulate(job)
    if job.get("source_version") in ("coach-ai-1", "coach-pdf-1"):
        from .coach_work import compute as coach_compute
        return coach_compute(job)
    if job.get("scope_id"):
        return advanced.compute(job)
    if job["step"] == 0:
        sample = load_sample(job)
        from .cache import reference_batch

        return {
            "catalog_version": provider_version(m),
            "version": job["source_version"],
            **reference_batch(job["source_version"], sample),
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
        authorized = owner_live(db, job["owner"])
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
        if not authorized:
            if job["source_version"] == "coach-ai-1":
                from .coach_work import cancel as release_request

                release_request(db, job["id"])
            db.execute("""UPDATE private.jobs SET state='CANCELLED',token=NULL,lease=NULL,
                       changed=clock_timestamp() WHERE id=%s""", (job["id"],))
            resources.reconcile(db, job, None, m)
            return True
        if job.get("source_version") == "scenario-1":
            from .coach_work import active
            if not active(db, job):
                db.execute("""UPDATE private.jobs SET state='CANCELLED',token=NULL,lease=NULL,
                            changed=clock_timestamp() WHERE id=%s""", (job["id"],))
                resources.reconcile(db,job,None,m)
                return True
        if value is None:
            advanced.record_retry(db, job, "Step unavailable")
        if job.get("source_version") in ("coach-ai-1", "coach-pdf-1"):
            from .coach_work import finish as coach_finish
            coach_finish(db,job,value)
        elif job.get("scope_id") and (value is not None or job["tries"] >= 3):
            advanced.complete_step(db, job, value)
        elif value is None:
            if job.get("scope_id"):
                db.execute(
                    "UPDATE private.job_steps SET state='QUEUED' WHERE job=%s AND seq=%s",
                    (job["id"], job["step"]),
                )
            db.execute(
                """UPDATE private.jobs SET state=CASE WHEN tries>=3 THEN 'FAILED' ELSE 'WAITING_RETRY' END,
                due=now()+tries*interval '5 seconds',token=NULL,lease=NULL,changed=clock_timestamp(),
                failure='step unavailable' WHERE id=%s""",
                (job["id"],),
            )
        elif job["step"] == 0:
            db.execute(
                """UPDATE private.jobs SET checkpoint=%s,token=NULL,lease=NULL,step=1,tries=0,
                state='QUEUED',changed=clock_timestamp(),failure=NULL WHERE id=%s""",
                (Jsonb(value), job["id"]),
            )
        else:
            if settings.local and value.get("algorithm") == "vct-1":
                from .sync import enqueue

                enqueue(db, job["source_version"], value["matches"])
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
        resources.reconcile(db, job, value, m)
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
        if committed:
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


def authorize_dispatch(request: Request, prefix=""):
    ts = request.headers.get("x-dispatch-time", "")
    ident = request.headers.get("x-dispatch-id", "")
    signature = request.headers.get("x-dispatch-signature", "")
    routed = not settings.local and not prefix
    lane = request.headers.get("x-dispatch-environment")
    if routed:
        if lane != settings.environment or request.headers.get("host") != settings.origin[8:]:
            raise HTTPException(401)
        prefix = f"worker.v2.{lane}.{settings.origin}."
    elif lane is not None:
        raise HTTPException(401)
    try:
        valid = (
            len(ts) == 10
            and ts.isascii()
            and ts.isdecimal()
            and abs(int(ts) - time.time()) <= 60
            and str(uuid.UUID(ident)) == ident
            and hmac.compare_digest(
                signature, digest(prefix + ts + "." + ident, "DISPATCH_SIGNING_SECRET")
            )
        )
    except (ValueError, TypeError):
        valid = False
    if not valid:
        raise HTTPException(401)
    with transaction() as db:
        if routed and not db.execute(
            "SELECT private.redeem_worker(%s,%s,%s) AS accepted", (ident, ts, settings.origin)
        ).fetchone()["accepted"]:
            raise HTTPException(409)
        db.execute("DELETE FROM private.dispatches WHERE received<now()-interval '5 minutes'")
        if not db.execute(
            "INSERT INTO private.dispatches(id) VALUES(%s) ON CONFLICT DO NOTHING", (ident,)
        ).rowcount:
            raise HTTPException(409)


@router.post("/internal/jobs/dispatch")
def internal(request: Request):
    authorize_dispatch(request)
    return {"processed": execute()}


@router.get("/jobs/{jid}/replay")
def reference(jid: uuid.UUID, start: int, end: int, owner: Owner, cursor: int = Query(default=0, ge=0)):
    if not 0 <= end - start <= 31 * 86400000:
        raise HTTPException(422)
    with transaction(owner) as db:
        row = db.execute(
            """SELECT r.payload FROM private.jobs j JOIN private.results r ON j.result=r.digest
                       WHERE j.owner=%s AND j.id=%s AND j.scope_id IS NULL""",
            (owner, jid),
        ).fetchone()
    if row is None:
        raise HTTPException(404)
    return {
        **window(row["payload"]["matches"], start, end, cursor, 5),
        "resolution": "series start",
        "source": "VCT Reference",
    }


@router.get("/jobs/{jid}/rounds")
def rounds(jid: uuid.UUID, series: str, owner: Owner, cursor: int = Query(default=0, ge=0)):
    with transaction(owner) as db:
        row = db.execute(
            """SELECT x AS data FROM private.jobs j JOIN private.sample s ON j.source_version=s.revision
                CROSS JOIN LATERAL jsonb_array_elements(s.payload) AS x
                WHERE j.id=%s AND j.owner=%s AND j.scope_id IS NULL AND j.state='COMPLETED' AND x->>'id'=%s""",
            (jid, owner, series),
        ).fetchone()
    if row is None:
        raise HTTPException(404)
    records = row["data"]["rounds"]
    return {
        "items": records[cursor : cursor + 25],
        "next": cursor + 25 if len(records) > cursor + 25 else None,
        "resolution": "round order",
        "source": "VCT Reference",
    }


@router.get("/jobs")
def listing(owner: Owner):
    return updates(owner)["jobs"]


ExpectedRevision = Annotated[int | None, Query(ge=0, le=2**63 - 1)]


def check_revision(row, expected):
    if expected is not None and row["revision"] != expected:
        raise HTTPException(409)


@router.get("/jobs/{jid}")
def detail(jid: uuid.UUID, owner: Owner, revision: ExpectedRevision = None):
    with transaction(owner) as db:
        row = db.execute(
            """SELECT j.id,j.created,j.changed,j.revision,j.state,j.scope_id,j.restricted,
            j.retries,j.source_version,
            j.failure,j.attempts,j.step,r.payload AS result FROM private.jobs j
            LEFT JOIN private.results r ON r.digest=j.result WHERE j.id=%s AND j.owner=%s
            FOR SHARE OF j""",
            (jid, owner),
        ).fetchone()
        if not row:
            raise HTTPException(404)
        check_revision(row, revision)
        if revision is None:
            row.pop("revision")
        return advanced.display(db, row)


def transition(jid, owner, action, revision=None):
    with transaction(owner) as db:
        row = db.execute(
            "SELECT * FROM private.jobs WHERE id=%s AND owner=%s FOR UPDATE", (jid, owner)
        ).fetchone()
        if not row:
            raise HTTPException(404)
        check_revision(row, revision)
        if action not in advanced.actions(row["state"]):
            raise HTTPException(409)
        if action == "retry" and row["restricted"]:
            advanced.require_starter()
        if action == "retry" and row["source_version"] in ("coach-ai-1", "coach-pdf-1"):
            raise HTTPException(409)
        step = row["step"]
        if action == "cancel":
            state = "CANCELLED"
            db.execute(
                "UPDATE private.job_steps SET state='QUEUED' WHERE job=%s AND state='PROCESSING'", (jid,)
            )
        else:
            state = "QUEUED"
            if row["scope_id"]:
                pending = db.execute(
                    """UPDATE private.job_steps SET state='QUEUED' WHERE job=%s
                     AND state<>'COMPLETED' RETURNING seq""",
                    (jid,),
                ).fetchall()
                if not pending:
                    raise HTTPException(409, "No unfinished steps")
                step = min(r["seq"] for r in pending)
        db.execute(
            """UPDATE private.jobs SET step=%s,state=%s,token=NULL,lease=NULL,
            tries=0,due=now(),failure=NULL,changed=clock_timestamp() WHERE id=%s""",
            (step, state, jid),
        )
        db.execute("SELECT set_config('match.internal','on',true)")
        if action == "cancel":
            if row["source_version"]=="coach-ai-1":
                from .coach_work import cancel as cancel_ai
                cancel_ai(db,jid)
            resources.release(db, jid)
        else:
            steps = resources.outstanding(db, jid, step, row["scope_id"])
            if not resources.check(db, jid, steps, row["restricted"]):
                state = "PAUSED_BUDGET"
    if action == "retry":
        dispatch()
    return {"state": state}


@router.post("/jobs/{jid}/cancel")
def cancel(jid: uuid.UUID, owner: Owner, revision: ExpectedRevision = None):
    return transition(jid, owner, "cancel", revision)


@router.post("/jobs/{jid}/retry")
def retry(jid: uuid.UUID, owner: Owner, revision: ExpectedRevision = None):
    return transition(jid, owner, "retry", revision)
