"""Private monthly ledger. Provider readings and local worker instrumentation have different scopes."""

from datetime import UTC, datetime

from fastapi import APIRouter, Depends
from pydantic import BaseModel, ConfigDict, Field

from .auth import administrator, transaction
from .config import settings

router = APIRouter(prefix="/admin/resources", dependencies=[Depends(administrator)])
ALLOWANCE = 14400
RESERVE = 4320
ADVANCED = ALLOWANCE - RESERVE


def protection(used, limit):
    ratio = used / limit if limit else 1
    return (
        "Suspended"
        if ratio > 0.95
        else "Prioritize active work"
        if ratio >= 0.85
        else "Prefer cached work"
        if ratio >= 0.7
        else "Normal"
    )


def month(now=None):
    return (now or datetime.now(UTC)).astimezone(UTC).date().replace(day=1)


def estimate(restricted, steps):
    # Round up representative CPU cost. Recheck each attempt against the remaining pool.
    return (6.0 if restricted else 0.20) * max(1, steps)


def _lock_month(db, period):
    db.execute(
        "INSERT INTO private.resource_month(period) VALUES (%s) ON CONFLICT DO NOTHING", (period,)
    )
    row = db.execute(
        "SELECT * FROM private.resource_month WHERE period=%s FOR UPDATE", (period,)
    ).fetchone()
    if db.execute(
        """DELETE FROM private.reservations WHERE expires<=now() OR period<%s""", (period,)
    ).rowcount:
        resume(db)
    return row


def snapshot(db, period=None):
    period = period or month()
    row = _lock_month(db, period)
    holds = db.execute(
        """SELECT coalesce(sum(cpu),0) cpu, coalesce(sum(calls),0) calls,count(*) n
     FROM private.reservations WHERE period=%s""",
        (period,),
    ).fetchone()
    size = db.execute("SELECT pg_database_size(current_database()) AS size").fetchone()["size"]
    total = row["cpu"] + max(0, (row["reported_cpu"] or 0) - row["baseline"])
    pending = holds["cpu"]
    remaining = max(0, row["cpu_limit"] - total - pending)
    level = protection(total + pending, row["cpu_limit"])
    storage = storage_level(size)
    return {
        **row,
        "held": pending,
        "reservations": holds["n"],
        "pending_calls": holds["calls"],
        "remaining": remaining,
        "accounted": total,
        "level": level,
        "database": size,
        "growth": size - row["database_start"],
        "storage": storage,
        "memory_gb_h": row["elapsed"] * 2 / 3600,
        "reserve": RESERVE,
        "allowance": ALLOWANCE,
        "environment": settings.environment.title(),
    }


def storage_level(size):
    return (
        "Suspend growth"
        if size >= 400_000_000
        else "Evict eligible cache"
        if size >= 350_000_000
        else "Warning"
        if size >= 300_000_000
        else "Normal"
    )


def check(db, job, steps, restricted, active=False):
    row = snapshot(db)
    held = db.execute("SELECT cpu,calls FROM private.reservations WHERE job=%s", (job,)).fetchone()
    unit = estimate(restricted, steps)
    old = held["cpu"] if held else 0
    overhead = max(0, row["accounted"] + row["held"] - old)
    high = protection(overhead, row["cpu_limit"])
    pending = row["pending_calls"] - (held["calls"] if held else 0) + steps
    calls = row["invocations"] + pending
    if (
        overhead + unit > row["cpu_limit"]
        or high == "Suspended"
        or (not active and not held and high == "Prioritize active work")
        or calls > 500_000
        or row["memory_gb_h"] + pending * 2 * 60 / 3600 > 360
        or row["payload"] + pending * 262144 > 5_000_000_000
        or row["storage"] == "Suspend growth"
    ):
        db.execute("DELETE FROM private.reservations WHERE job=%s", (job,))
        db.execute(
            """UPDATE private.jobs SET state='PAUSED_BUDGET',failure='Paused to protect capacity',
            token=NULL,lease=NULL,changed=clock_timestamp(),
            due=(date_trunc('month',now() AT TIME ZONE 'UTC')+interval '1 month') AT TIME ZONE 'UTC'
            WHERE id=%s""",
            (job,),
        )
        return False
    db.execute(
        """INSERT INTO private.reservations(job,period,cpu,calls,expires)
        VALUES (%s,%s,%s,%s,now()+interval '10 minutes')
        ON CONFLICT(job) DO UPDATE SET cpu=excluded.cpu,period=excluded.period,calls=excluded.calls,expires=excluded.expires""",
        (job, row["period"], unit, steps),
    )
    return True


def release(db, jid):
    if db.execute("DELETE FROM private.reservations WHERE job=%s", (jid,)).rowcount:
        resume(db)


def resume(db):
    db.execute("SELECT private.wake_budget()")


def reconcile(db, job, value, m):
    import orjson

    # Settle under the same lock. Only the subsequent reservation needs the
    # storage reading and hold totals, after the counters have been charged.
    row = _lock_month(db, month())
    counts = (value or {}).get("cache", {})
    db.execute(
        """UPDATE private.resource_month SET cpu=cpu+%s,elapsed=elapsed+%s,
        peak=greatest(peak,%s),downloaded=downloaded+%s,invocations=invocations+1,payload=payload+%s,
        reused=reused+%s,processed=processed+%s WHERE period=%s""",
        (
            m["cpu_s"],
            m["elapsed_s"],
            m["rss_bytes"],
            m["bytes"],
            len(orjson.dumps(value)) if value else 0,
            counts.get("reused", 0) if job.get("scope_id") or not job["step"] else 0,
            counts.get("processed", 0) if job.get("scope_id") or not job["step"] else 0,
            row["period"],
        ),
    )
    remaining = db.execute("SELECT state,step FROM private.jobs WHERE id=%s", (job["id"],)).fetchone()
    if remaining["state"] in ("QUEUED", "WAITING_RETRY"):
        steps = outstanding(db, job["id"], remaining["step"], job.get("scope_id"))
        check(db, job["id"], steps, job.get("restricted", False), True)
    else:
        release(db, job["id"])


def outstanding(db, jid, step, scope):
    if not scope:
        return 2 - step
    return max(
        1,
        db.execute(
            """SELECT count(*) n FROM private.job_steps WHERE job=%s
        AND state IN ('QUEUED','PROCESSING')""",
            (jid,),
        ).fetchone()["n"],
    )


@router.get("")
def usage():
    with transaction() as db:
        return snapshot(db)


class Adjustment(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)
    cpu_limit: float | None = Field(default=None, ge=0, le=ADVANCED)
    reported_cpu: float | None = Field(default=None, ge=0)


@router.patch("")
def adjust(data: Adjustment):
    with transaction() as db:
        row = snapshot(db)
        if data.reported_cpu is not None:
            db.execute(
                """UPDATE private.resource_month SET reported_cpu=%s,reported_at=now(),baseline=cpu WHERE period=%s""",
                (data.reported_cpu, row["period"]),
            )
        if data.cpu_limit is not None:
            db.execute(
                "UPDATE private.resource_month SET cpu_limit=%s WHERE period=%s",
                (data.cpu_limit, row["period"]),
            )
        resume(db)
        result = snapshot(db)
    from .jobs import dispatch

    dispatch()
    return result
