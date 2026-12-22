"""Session-scoped management projections. No prompts, raw logs or device records."""

from typing import Literal

from fastapi import APIRouter, Depends, Request
from pydantic import BaseModel, ConfigDict

from . import ai, cache
from .auth import administrator, transaction, visitor
from .resources import month

router = APIRouter()


@router.get("/settings/usage")
def personal_usage(owner=Depends(visitor)):
    with transaction() as db:
        return db.execute("""
            SELECT count(*) requests,
              count(*) FILTER (WHERE state IN ('reserved','sent','unknown')) pending,
              coalesce(sum(maximum) FILTER (WHERE state IN ('reserved','sent','unknown')),0)::bigint held,
              coalesce(sum(cost),0)::bigint spent
            FROM private.ai_requests a JOIN private.ai_reservations r ON r.request=a.id
            LEFT JOIN private.ai_usage u ON u.request=a.id
            WHERE owner=%s AND environment=private.worker_environment()
            AND ((day=(now() AT TIME ZONE 'UTC')::date AND state<>'released')
                 OR state IN ('reserved','sent','unknown'))""", (owner,)).fetchone()


@router.get("/admin/diagnostics/{area}", dependencies=[Depends(administrator)])
def diagnostics(area: Literal["model", "logs", "performance", "validation"], request: Request):
    with transaction() as db:
        if area == "model":
            policy = ai.Policy(**ai.settings_row(db)["policy"])
            result = {"model": ai.MODEL if policy.model == ai.MODEL else None,
                      "version": ai.PROMPT, "enabled": policy.enabled}
        elif area == "logs":
            result = {"events": db.execute("""
                SELECT date_trunc('minute',changed) AS at FROM private.ai_audit
                ORDER BY revision DESC LIMIT 25""").fetchall()}
        elif area == "performance":
            period = month()
            worker = db.execute("""
                SELECT elapsed,peak,invocations,processed FROM private.resource_month
                WHERE period=%s""", (period,)).fetchone()
            jobs = db.execute("""
                SELECT count(*) AS terminal, count(*) FILTER (WHERE state='FAILED') AS failures,
                  avg(extract(epoch FROM changed-created))::float AS turnaround
                FROM private.jobs WHERE changed >= %s::date AT TIME ZONE 'UTC'
                AND state IN ('COMPLETED','FAILED')""", (period,)).fetchone()
            result = {"start": period, "worker": worker, "jobs": jobs}
        else:
            # Approved historical release decision in docs/phase-7-practical.md.
            result = {"check": "Prediction release review", "version": "PHASE-7-PRACTICAL-005",
                      "date": "2026-12-16", "outcome": "Withheld",
                      "summary": "Practical research accepted locally. All 47 prediction holds remain."}
    administrator(request)
    return result


@router.get("/admin/maintenance", dependencies=[Depends(administrator)])
def maintenance():
    with transaction() as db:
        rows = db.execute("""
            SELECT audited_at,field,disposition,facts FROM private.catalog_maintenance
            ORDER BY field,disposition""").fetchall()
        counts = db.execute("""
            SELECT count(*) FILTER (WHERE expires<=now()) expired,
                   count(*) FILTER (WHERE expires>now()) active
            FROM private.analysis_cache_entries
            WHERE component=%s AND policy=%s AND audience=%s""",
            (cache.COMPONENT, cache.POLICY_VERSION, cache.AUDIENCE)).fetchone()
        return {"catalog": rows, "cache": counts}


class Cleanup(BaseModel):
    model_config = ConfigDict(extra="forbid")
    scope: Literal["expired-shared-round-wins"]


@router.post("/admin/maintenance/cleanup", dependencies=[Depends(administrator)])
def cleanup(body: Cleanup):
    with transaction() as db:
        removed = db.execute("""
            DELETE FROM private.analysis_cache_entries WHERE key IN (
                SELECT key FROM private.analysis_cache_entries
                WHERE component=%s AND policy=%s AND audience=%s AND expires<=now()
                ORDER BY expires LIMIT 100 FOR UPDATE SKIP LOCKED)""",
            (cache.COMPONENT, cache.POLICY_VERSION, cache.AUDIENCE)).rowcount
        return {"removed": removed}

