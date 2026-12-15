"""Signed, size-limited transfers for verified VCT series summaries only."""

import hashlib
import hmac
import os
import time
import uuid
from typing import Literal

import httpx
import orjson
from fastapi import APIRouter, Depends, HTTPException, Request
from psycopg.types.json import Jsonb
from pydantic import BaseModel, ConfigDict, Field, ValidationError

from . import cache
from .auth import transaction, visitor
from .config import HOSTED, authorized_origin, settings
from .fusion import digest

router = APIRouter()
PATH = "/api/v1/internal/sync/results"
LIMIT = 16384


class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)


class Totals(Strict):
    id: str = Field(pattern=r"^[0-9]{1,18}$")
    ms: int = Field(gt=0)
    teams: list[str] = Field(min_length=2, max_length=2)
    rounds: int = Field(gt=0, le=500)
    wins: list[int] = Field(min_length=2, max_length=2)


class Packet(Strict):
    policy: Literal["vct-public-1"]
    algorithm: Literal["vct-1"]
    source: Literal["vct_summary"]
    version: str = Field(pattern="^[a-f0-9]{64}$")
    content_hash: str = Field(pattern="^[a-f0-9]{64}$")
    sid: str = Field(pattern="^[0-9]{1,18}$")
    result: Totals | None = None


class Batch(Strict):
    operation: Literal["compare", "upsert"]
    entries: list[Packet] = Field(min_length=1, max_length=12)


def signing_key():
    if settings.sync_destination not in HOSTED:
        return None
    key = "SYNC_SIGNING_SECRET"
    if settings.local and settings.sync_destination == "production":
        key = "SYNC_PRODUCTION_SIGNING_SECRET"
    value = os.getenv(key, "")
    return value.encode() if len(value) >= 32 else None


def target():
    if not settings.local:
        return settings.origin
    preview = os.getenv("WORKER_PREVIEW_ORIGIN", "")
    production = os.getenv("WORKER_PRODUCTION_ORIGIN", "")
    if preview == production:
        return ""
    return preview if settings.sync_destination == "preview" else production


def signed(body, stamp, nonce):
    mac_key = signing_key()
    if not mac_key:
        raise ValueError("Sync disabled")
    prefix = f"POST\n{PATH}\n{settings.sync_destination}\n{target()}\n{stamp}\n{nonce}\n".encode()
    return hmac.new(mac_key, prefix + body, hashlib.sha256).hexdigest()


def envelope(operation, entries):
    body = orjson.dumps({"operation": operation, "entries": entries}, option=orjson.OPT_SORT_KEYS)
    if len(body) > LIMIT:
        raise ValueError("Transfer too large")
    stamp = str(int(time.time()))
    nonce = str(uuid.uuid4())
    return body, {
        "Content-Type": "application/json",
        "x-sync-environment": settings.sync_destination,
        "x-sync-at": stamp,
        "x-sync-nonce": nonce,
        "x-sync-signature": signed(body, stamp, nonce),
    }


def packet(version, result):
    return Packet(
        policy=cache.POLICY_VERSION,
        algorithm=cache.ALGORITHM,
        source="vct_summary",
        version=version,
        sid=result["id"],
        content_hash=digest(result),
        result=Totals.model_validate(result),
    ).model_dump()


def enqueue(db, version, results):
    if not settings.local or settings.sync_destination not in HOSTED or not cache.permitted():
        return
    for item in results:
        entry = packet(version, item)
        token = cache.key(version, item["id"])
        db.execute(
            """INSERT INTO private.sync_outbox AS o(key,content_hash,payload,expires)
            VALUES (%s,%s,%s,now()+interval '7 days')
            ON CONFLICT(key,destination) DO UPDATE SET content_hash=excluded.content_hash,payload=excluded.payload,
            state='Pending',due=now(),attempts=0,lease=NULL,expires=excluded.expires,updated=now()
            WHERE o.content_hash<>excluded.content_hash OR o.expires<=now()""",
            (token, entry["content_hash"], Jsonb(entry)),
        )


def receive(body, headers):
    if len(body) > LIMIT:
        raise HTTPException(413)
    if not signing_key() or not cache.permitted():
        raise HTTPException(503)
    try:
        stamp = headers["x-sync-at"]
        nonce = headers["x-sync-nonce"]
        if (
            headers["x-sync-environment"] != settings.sync_destination
            or abs(time.time() - int(stamp)) > 60
            or str(uuid.UUID(nonce)) != nonce
            or not hmac.compare_digest(signed(body, stamp, nonce), headers["x-sync-signature"])
        ):
            raise ValueError
    except (KeyError, ValueError, TypeError):
        raise HTTPException(403) from None
    try:
        batch = Batch.model_validate_json(body)
    except ValidationError:
        raise HTTPException(422) from None
    ack = []
    with transaction() as db:
        db.execute("DELETE FROM private.sync_nonces WHERE expires<now()")
        if not db.execute(
            """INSERT INTO private.sync_nonces VALUES (%s,now()+interval '3 minutes')
            ON CONFLICT DO NOTHING""",
            (nonce,),
        ).rowcount:
            raise HTTPException(409)
        source = db.execute("SELECT revision,payload FROM private.sample WHERE singleton").fetchone()
        if not source:
            raise HTTPException(409)
        reference = {x["id"]: x for x in source["payload"]}
        db.execute("SELECT pg_advisory_xact_lock(hashtextextended(%s,0))", (source["revision"],))
        for entry in batch.entries:
            if (
                entry.version != source["revision"]
                or entry.sid not in reference
                or entry.policy != cache.POLICY_VERSION
                or entry.algorithm != cache.ALGORITHM
            ):
                raise HTTPException(409)
            token = cache.key(entry.version, entry.sid)
            if (batch.operation == "upsert") != (entry.result is not None):
                raise HTTPException(422)
            if entry.result:
                expected = cache.summary(reference[entry.sid])
                if entry.result.model_dump() != expected or entry.content_hash != digest(expected):
                    raise HTTPException(422)
            stored = db.execute(
                """SELECT 1 FROM private.sync_records s JOIN private.analysis_cache_entries c USING(key)
                WHERE s.key=%s AND s.content_hash=%s AND c.content_hash=s.content_hash AND c.expires>now()""",
                (token, entry.content_hash),
            ).fetchone()
            if not stored and entry.result:
                if not cache.insert(db, entry.version, expected):
                    raise HTTPException(503)
                db.execute(
                    """INSERT INTO private.sync_records(key,content_hash) VALUES (%s,%s)
                    ON CONFLICT(key,environment) DO UPDATE SET content_hash=excluded.content_hash,received=now()""",
                    (token, entry.content_hash),
                )
            if stored or entry.result:
                ack.append(token)
    return {"accepted": ack}


@router.post("/internal/sync/results")
async def upload(request: Request):
    from starlette.concurrency import run_in_threadpool

    if not settings.local and request.headers.get("host") != settings.origin[8:]:
        raise HTTPException(403)
    body = bytearray()
    async for part in request.stream():
        if len(body) + len(part) > LIMIT:
            raise HTTPException(413)
        body.extend(part)
    return await run_in_threadpool(receive, bytes(body), request.headers)


def send(body, headers):
    if not settings.local or os.getenv("SYNC_ENABLED") != "1":
        raise ValueError("Disabled")
    origin = target()
    lane = settings.sync_destination
    if lane not in HOSTED or not authorized_origin(origin) or headers.get("x-sync-environment") != lane:
        raise ValueError("Missing sync route")
    bypass = os.getenv(f"SYNC_{lane.upper()}_PROTECTION")
    if lane == "preview" and not bypass:
        raise ValueError("Preview protection required")
    if bypass:
        headers = {**headers, "x-vercel-protection-bypass": bypass}
    r = httpx.post(origin + PATH, content=body, headers=headers, timeout=20, follow_redirects=False)
    r.raise_for_status()
    return r.json()


def claim():
    lease = uuid.uuid4()
    with transaction() as db:
        db.execute("""DELETE FROM private.sync_outbox WHERE expires<now()-interval '1 day'""")
        db.execute(
            """UPDATE private.sync_outbox SET state='Expired',lease=NULL,payload='{}'
            WHERE state<>'Expired' AND (expires<=now() OR payload->>'policy'<>%s
            OR payload->>'algorithm'<>%s OR NOT EXISTS
            (SELECT 1 FROM private.sample WHERE revision=sync_outbox.payload->>'version') OR NOT %s)""",
            (cache.POLICY_VERSION, cache.ALGORITHM, cache.permitted()),
        )
        rows = db.execute(
            """UPDATE private.sync_outbox SET lease=%s,due=now()+interval '90 seconds',
            attempts=attempts+1 WHERE key IN (SELECT key FROM private.sync_outbox
            WHERE state IN ('Pending','Failed') AND due<=now() ORDER BY due,key LIMIT 12
            FOR UPDATE SKIP LOCKED) RETURNING key,payload""",
            (lease,),
        ).fetchall()
    return lease, {r["key"]: r["payload"] for r in rows}


def drain(transport=send):
    lease, rows = claim()
    usage = {"bytes": 0, "uploaded": 0, "accepted": 0, "claimed": len(rows)}
    if not rows:
        return usage

    def call(operation, items):
        body, headers = envelope(operation, items)
        usage["bytes"] += len(body)
        if operation == "upsert":
            usage["uploaded"] += len(items)
        return set(transport(body, headers)["accepted"]) & rows.keys()

    ack = set()
    try:
        checks = [{k: v for k, v in r.items() if k != "result"} for r in rows.values()]
        ack = call("compare", checks)
        pending = [v for k, v in rows.items() if k not in ack]
        if pending:
            ack.update(call("upsert", pending))
    except (ValueError, KeyError, TypeError, httpx.HTTPError, OSError):
        pass
    with transaction() as db:
        for token in rows:
            state = "Synchronized" if token in ack else "Failed"
            if not db.execute(
                """UPDATE private.sync_outbox SET state=%s,updated=now(),lease=NULL,
                due=now()+least(3600,power(2,least(attempts,12))) * interval '1 second'
                WHERE key=%s AND lease=%s""",
                (state, token, lease),
            ).rowcount:
                continue
            if token in ack:
                db.execute("DELETE FROM private.sync_errors WHERE key=%s", (token,))
                usage["accepted"] += 1
            else:
                db.execute(
                    """INSERT INTO private.sync_errors(key,reason) VALUES (%s,'Delivery unavailable')
                    ON CONFLICT(key,destination) DO UPDATE SET updated=now()""",
                    (token,),
                )
    return usage


def worker(stop):
    while not stop.wait(5):
        if signing_key() and authorized_origin(target()) and os.getenv("SYNC_ENABLED") == "1":
            try:
                drain()
            except Exception:  # noqa: BLE001 - Recover expired leases without exposing failures.
                from .metrics import audit

                audit("failed")


@router.get("/sync/status", dependencies=[Depends(visitor)])
def status():
    with transaction() as db:
        if settings.local:
            rows = db.execute("""SELECT CASE WHEN expires<=now() THEN 'Expired' ELSE state END AS synchronization,
                'Complete' AS processing, count(*) AS results FROM private.sync_outbox GROUP BY 1""").fetchall()
        else:
            rows = db.execute("""SELECT CASE WHEN expires<=now() THEN 'Expired' ELSE 'Synchronized' END AS synchronization,
                'Complete' AS processing, count(*) AS results FROM private.sync_records JOIN private.analysis_cache_entries USING(key)
                GROUP BY 1""").fetchall()
    return {"states": rows, "configured": bool(signing_key())}


@router.get("/sync/results/{sid}", dependencies=[Depends(visitor)])
def result(sid: str):
    with transaction() as db:
        record = db.execute(
            """SELECT c.payload,c.version,c.content_hash FROM private.sync_records s
            JOIN private.analysis_cache_entries c USING(key) JOIN private.sample p ON p.revision=c.version
            WHERE c.match_id=%s AND c.audience=%s AND c.policy=%s AND c.expires>now()
            AND s.content_hash=c.content_hash""",
            (sid, cache.AUDIENCE, cache.POLICY_VERSION),
        ).fetchone()
        if settings.local and not record:
            record = db.execute(
                """SELECT c.payload,c.version,c.content_hash FROM private.sync_outbox o
                JOIN private.analysis_cache_entries c USING(key) JOIN private.sample p ON p.revision=c.version
                WHERE c.match_id=%s AND c.audience=%s AND c.policy=%s AND c.expires>now()
                AND o.content_hash=c.content_hash AND o.expires>now() AND o.state='Synchronized'""",
                (sid, cache.AUDIENCE, cache.POLICY_VERSION),
            ).fetchone()
    if not cache.permitted() or not record or digest(record["payload"]) != record["content_hash"]:
        raise HTTPException(404, "Insufficient Data")
    return {
        "source": "VCT Reference",
        "historical": True,
        "processing": "Complete",
        "synchronization": "Synchronized",
        **record,
    }
