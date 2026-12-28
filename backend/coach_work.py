"""One-step processors on the normal job queue. Never replay a provider dispatch."""

from uuid import uuid4

from fastapi import HTTPException
from psycopg.types.json import Jsonb

from . import ai, reports, resources
from .auth import require_live, transaction
from .credentials import credential

AI = "coach-ai-1"
PDF = "coach-pdf-1"


def require_version(db, owner, version):
    require_live(db, owner)
    if not db.execute(
        """SELECT 1 FROM private.report_versions
           WHERE owner=%s AND id=%s AND expires>clock_timestamp()""", (owner, version)
    ).fetchone():
        raise HTTPException(410)


def enqueue(db, owner, job, processor):
    db.execute(
        """INSERT INTO private.jobs(id,owner,request_key,source_version,step)
                  VALUES (%s,%s,%s,%s,1)""",
        (job, owner, uuid4(), processor),
    )
    if not resources.check(db, job, 1, False):
        raise HTTPException(429)


def submit_ai(body, owner, event, automatic=False):
    from .jobs import dispatch

    report = reports.saved(body.versionId, owner)
    if bool(event) != (report["kind"] == "death") or report["reason"]:
        raise HTTPException(403)
    job = uuid4()
    with transaction() as db:
        require_version(db, owner, body.versionId)
        p = ai.Policy(**ai.settings_row(db, True)["policy"])
        payload = reports.package(report, p, event)
        previous = ai.reserve(db, owner, body.versionId, job, payload, body.revision, automatic)
        if previous:
            return {"job": previous["job"], "cached": previous["state"] == "accepted"}
        enqueue(db, owner, job, AI)
    dispatch()
    return {"job": job, "cached": False}


def cancel(db, job):
    db.execute(
        """UPDATE private.ai_requests SET state=CASE WHEN state='reserved' THEN 'released' ELSE 'unknown' END
                  WHERE job=%s AND state IN ('reserved','sent')""",
        (job,),
    )


def active(db, job):
    return db.execute(
        """SELECT 1 FROM private.jobs j JOIN private.codes c ON c.id=j.owner
      WHERE j.id=%s AND j.token=%s AND j.state='PROCESSING' AND j.lease>now()
      AND NOT c.revoked AND c.expires>now() FOR UPDATE OF j""",
        (job["id"], job["token"]),
    ).fetchone()


def compute(job):
    if job["source_version"] == PDF:
        from .printing import prepare

        return prepare(job)
    with transaction() as db:
        row = db.execute(
            """SELECT a.*,r.pricing,r.maximum FROM private.ai_requests a
        JOIN private.ai_reservations r ON r.request=a.id WHERE a.job=%s AND a.owner=%s
        AND a.environment=private.worker_environment()
        AND a.state='reserved' AND r.expires>now() AND a.day=(now() AT TIME ZONE 'UTC')::date""",
            (job["id"], job["owner"]),
        ).fetchone()
    if not row:
        return None
    report = reports.saved(row["version"], row["owner"])
    with transaction() as db:
        if not active(db, job):
            return None
        settings = ai.settings_row(db, True)
        p, terms, reason, cap = ai.limits(settings)
        if (
            reason
            or row["policy"] != settings["revision"]
            or row["pricing"] != terms.model_dump()
            or row["maximum"] != cap * terms.input + p.output * terms.output
        ):
            return None
        payload = reports.package(report, p)
        if not ai.fits(payload, cap):
            return None
        if not db.execute(
            """UPDATE private.ai_requests SET state='sent' WHERE id=%s AND state='reserved'
            AND day=(clock_timestamp() AT TIME ZONE 'UTC')::date
            AND EXISTS(SELECT FROM private.ai_reservations WHERE request=%s AND expires>clock_timestamp())""",
            (row["id"], row["id"]),
        ).rowcount:
            return None
    raw = None
    choices = None
    try:
        raw = ai.provider("responses", credential("OPENAI_API_KEY"), payload)
        choices = reports.validate_choices(raw, payload)
    finally:
        # Even invalid output or a lost lease must reconcile independently of result publication.
        with transaction() as db:
            db.execute("SELECT id FROM private.ai_requests WHERE id=%s FOR UPDATE", (row["id"],))
            if not ai.reconcile(db, row, raw, choices is not None):
                choices = None
    if choices:
        return {"request": str(row["id"]), "version": str(row["version"]), "choices": choices}
    return None


def finish(db, job, value):
    if job["source_version"] == AI:
        if value and not db.execute(
            """INSERT INTO private.ai_interpretations
               SELECT %s, owner, id, %s FROM private.report_versions
               WHERE owner=%s AND id=%s AND expires>clock_timestamp()""",
            (value["request"], Jsonb(value["choices"]), job["owner"], value["version"]),
        ).rowcount:
            value = None
        if not value:
            cancel(db, job["id"])
    elif value and not db.execute(
        """UPDATE private.export_receipts e SET rendered=%s FROM private.report_versions v
           WHERE e.job=%s AND e.owner=%s AND e.consumed IS NULL AND e.expires>clock_timestamp()
           AND v.id=e.version AND v.owner=e.owner AND v.expires>clock_timestamp()""",
        (value["hash"], job["id"], job["owner"]),
    ).rowcount:
        value = None
    db.execute(
        """UPDATE private.jobs SET state=%s,token=NULL,lease=NULL,changed=clock_timestamp(),failure=%s
                  WHERE id=%s""",
        (
            "COMPLETED" if value else "FAILED",
            None if value else "Report unavailable. Check rights, capacity and provider status.",
            job["id"],
        ),
    )
