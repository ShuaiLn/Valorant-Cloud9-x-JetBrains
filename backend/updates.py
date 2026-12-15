"""Consolidated authenticated change feed and persistent notification history."""

from datetime import datetime
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, ConfigDict, Field

from .advanced import LABELS, display
from .auth import transaction, visitor

router = APIRouter()
Owner = Annotated[UUID, Depends(visitor)]
COLUMNS = "id,job,state,seen,announced,created,revision,issued"


def notices(rows):
    return [{**r, "message": f"Analysis {r['job'].hex[:8]} · {LABELS[r['state']]}"} for r in rows]


@router.get("/jobs/updates")
def updates(owner: Owner, since: str | None = None):
    timestamp = None
    try:
        if since and not since.isdecimal():
            timestamp = datetime.fromisoformat(since)
        cursor = int(since) if since and not timestamp else 0
        if not 0 <= cursor < 2**63:
            raise ValueError
    except (ValueError, OverflowError):
        raise HTTPException(422, "Invalid cursor") from None
    with transaction(owner) as db:
        # Revisions are allocated under one row lock per owner. Bound both queries by a common cutoff.
        bounds = db.execute(
            """SELECT revision FROM (
            SELECT revision FROM private.jobs WHERE owner=%s AND revision>%s
            UNION SELECT revision FROM private.notifications WHERE owner=%s AND revision>%s
            ) changes ORDER BY revision LIMIT 51""",
            (owner, cursor, owner, cursor),
        ).fetchall()
        end = bounds[min(len(bounds), 50) - 1]["revision"] if bounds else cursor
        if not since or timestamp:
            latest = db.execute(
                "SELECT revision FROM private.change_clock WHERE owner=%s", (owner,)
            ).fetchone()
            end = latest["revision"] if latest else 0
        rows = db.execute(
            """SELECT j.id,j.state,j.changed,j.step,j.attempts,j.failure,j.scope_id,
             j.restricted,j.created,j.revision,j.source_version,r.payload AS result FROM private.jobs j
             LEFT JOIN private.results r ON r.digest=j.result WHERE j.owner=%s
             AND j.revision>%s AND j.revision<=%s AND (%s::timestamptz IS NULL OR j.changed>%s)
             ORDER BY j.revision DESC LIMIT 50""",
            (owner, cursor, end, timestamp, timestamp),
        ).fetchall()
        items = db.execute(
            f"""SELECT {COLUMNS} FROM private.notifications
            WHERE owner=%s AND revision>%s AND revision<=%s ORDER BY revision DESC LIMIT 50""",
            (owner, cursor, end),
        ).fetchall()
        count = db.execute(
            "SELECT count(*) n FROM private.notifications WHERE owner=%s AND NOT seen", (owner,)
        ).fetchone()["n"]
        return {
            "jobs": [display(db, r) for r in reversed(rows)],
            "since": str(end),
            "notifications": notices(items),
            "unread": count,
            "more": bool(since and not timestamp and len(bounds) > 50),
        }


@router.get("/notifications")
def history(owner: Owner, before: int = Query(2**63 - 1, gt=0, lt=2**63)):
    with transaction(owner) as db:
        rows = db.execute(
            f"""SELECT {COLUMNS} FROM private.notifications WHERE owner=%s AND issued<%s
            ORDER BY issued DESC LIMIT 51""",
            (owner, before),
        ).fetchall()
    return {"notifications": notices(rows[:50]), "next": rows[49]["issued"] if len(rows) > 50 else None}


class Receipt(BaseModel):
    model_config = ConfigDict(extra="forbid")
    ids: list[UUID] = Field(min_length=1, max_length=50)
    announce: bool = False


@router.post("/notifications/read")
def acknowledge(body: Receipt, owner: Owner):
    with transaction(owner) as db:
        # Reading and claiming a popup are independent. Concurrent tabs can only win once.
        if body.announce:
            rows = db.execute(
                """UPDATE private.notifications SET announced=true
                WHERE owner=%s AND id=ANY(%s) AND NOT announced AND NOT seen RETURNING id""",
                (owner, body.ids),
            )
        else:
            rows = db.execute(
                """UPDATE private.notifications SET seen=true,announced=true,
                revision=private.bump_owner(owner) WHERE owner=%s AND id=ANY(%s) AND NOT seen RETURNING id""",
                (owner, body.ids),
            )
        return {"accepted": [r["id"] for r in rows]}
