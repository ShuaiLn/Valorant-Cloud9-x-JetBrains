"""One sanitized, bounded projection for accessible HTML and independent PDF."""

import os
from hashlib import sha256
from html import escape
from typing import Literal
from uuid import UUID, uuid4

import orjson
from fastapi import APIRouter, HTTPException, Query, Response
from fastapi.responses import HTMLResponse
from psycopg.types.json import Jsonb
from pydantic import Field

from . import coach_work, reports
from .auth import transaction
from .fusion import digest
from .scopes import Owner

router = APIRouter()
Paper = Literal["A4", "Letter"]
NOTICE = "Private coaching copy. Permissions are checked for each new copy. Saved and printed copies cannot be recalled."
CAP = 24576
LIMIT = 12


class Export(reports.Body):
    versionId: UUID
    paper: Paper = "A4"
    locale: Literal["en"] = "en"
    format: Literal["PDF"] = "PDF"
    sectionIds: list[str] = Field(min_length=1, max_length=60)


def projection(report, ids, paper):
    sections = {s["id"]: s for s in report["sections"]}
    if len(set(ids)) != len(ids) or set(ids) - sections.keys():
        raise HTTPException(422)
    blocks = []
    history = synthetic = 0
    for key, s in sections.items():
        if key not in ids or not reports.granted(s, "print"):
            continue
        # No raw links, provider text, screenshots, identifiers or arbitrary figures.
        original = s["source"] == reports.PRACTICE
        example = s["source"] == reports.EXERCISE
        if example:
            synthetic += 1
        elif not original:
            if (
                s["category"] != "Observed"
                or s["metric"] != "Round wins"
                or s["values"]["total"] < 20
                or len(s["support"]) < 3
            ):
                continue
            history += 1
        rows = [
            ("Trigger", s["trigger"]),
            ("Response", s["response"]),
            ("Fallback", s["contingency"]),
            ("Risk", s["risk"]),
            ("Limits", s["limitation"]),
            ("Source", s["source"].replace("Match Room", "EchoCore") + " / " + s["pin"][:12]),
        ]
        if example:
            rows[:0] = [
                ("Sample", s["subject"]),
                ("Event" if s.get("event") else s["metric"], s["value"]),
                ("Supporting", ", ".join(s["support"]) or "None"),
                ("Contrary", ", ".join(s["contrary"]) or "None"),
            ]
            if "interpretation" in s:
                rows.append(("AI prompt", s["model"] + " / " + s["interpretation"]))
        elif not original:
            rows[:0] = [
                ("Sample", s["subject"] + " / " + s["period"]),
                ("Round wins", s["value"]),
                (
                    "Evidence",
                    str(len(s["support"]))
                    + " supporting series, "
                    + str(len(s["contrary"]))
                    + " mixed or contrary",
                ),
            ]
        blocks.append(
            {
                "title": s["map"] + " / " + s["side"],
                "rows": rows,
                "percent": None if original else s["values"].get("percent"),
            }
        )
    if not blocks:
        raise HTTPException(403)
    # Bound combined reconstruction. Per-element approval cannot release complementary splits.
    if history > 1 or (history and synthetic) or len(blocks) > LIMIT:
        raise HTTPException(413)
    total = len(sections) - len(blocks)
    view = {
        "title": "Coach preparation",
        "paper": paper,
        "date": report["created"][:10],
        "audience": "Private session",
        "summary": f"{len(blocks)} sections. {total} omitted by selection or permission.",
        "version": digest(blocks)[:12],
        "method": (
            f"Synthetic {report['kind']} / {report['focus']} focus. No historical results."
            if synthetic
            else "Descriptive review"
            if history
            else "General practice only. Match data excluded."
        ),
        "blocks": blocks,
        "omissions": total,
        "notice": NOTICE,
    }
    if len(orjson.dumps(view)) > CAP:
        raise HTTPException(413)
    return view


def html(view):
    blocks = []
    for b in view["blocks"]:
        pct = b["percent"]
        chart = (
            ""
            if pct is None
            else f'<meter min="0" max="100" value="{pct}" aria-label="Round wins">{pct}%</meter>'
        )
        rows = "".join(
            f'<tr><th scope="row">{escape(k)}</th><td>{escape(v)}</td></tr>' for k, v in b["rows"]
        )
        blocks.append(
            f"<section><h2>{escape(b['title'])}</h2>{chart}<table><thead><tr><th>Review</th><th>Coaching notes</th></tr></thead><tbody>{rows}</tbody></table></section>"
        )
    return f"""<!doctype html><html lang="en"><meta charset="utf-8"><title>EchoCore / {view["title"]}</title>
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <style>@page{{size:{view["paper"]};margin:18mm;@top-left{{content:"EchoCore / Coach preparation"}}@bottom-right{{content:counter(page)}}}}
    body{{color:#111;background:#fff;max-width:47rem;margin:auto;padding:1rem;font:11pt/1.45 sans-serif;overflow-wrap:anywhere}}
    h1,h2{{break-after:avoid}}table{{width:100%;border-collapse:collapse}} th,td{{border-bottom:1px solid #555;text-align:left;padding:.4rem;vertical-align:top}}
    thead{{display:table-header-group}}section,tr{{break-inside:avoid}}@media print{{body{{padding:0}}}}</style>
    <main><h1>{view["title"]}</h1><p>{view["audience"]} / {view["date"]} / {view["version"]}</p>
    <p>{view["summary"]} {view["method"]}</p>{"".join(blocks)}<p>{NOTICE}</p></main></html>"""


@router.get("/reports/{rid}/print")
def print_view(
    rid: UUID,
    version: UUID,
    owner: Owner,
    paper: Paper = "A4",
    sections: str | None = Query(None, max_length=1400),
):
    if rid != version:
        raise HTTPException(409)
    report = reports.saved(version, owner)
    ids = sections.split(".") if sections is not None else [s["id"] for s in report["sections"]]
    return HTMLResponse(
        html(projection(report, ids, paper)),
        headers={
            "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
            "Referrer-Policy": "no-referrer",
            "Cache-Control": "private, no-store",
            "Expires": "0",
        },
    )


def enabled():
    if os.getenv("COACH_PDF_DISABLED", "0") != "0":
        raise HTTPException(503)


@router.post("/reports/{rid}/exports", status_code=202)
def export(rid: UUID, body: Export, owner: Owner):
    from .jobs import dispatch

    if body.versionId != rid:
        raise HTTPException(409)
    view = projection(reports.saved(rid, owner), body.sectionIds, body.paper)
    enabled()
    job = uuid4()
    with transaction() as db:
        db.execute("SELECT pg_advisory_xact_lock(hashtext(%s))", ("pdf:" + str(owner),))
        if (
            db.execute(
                "SELECT count(*) n FROM private.export_receipts WHERE owner=%s AND expires>now()",
                (owner,),
            ).fetchone()["n"]
            >= 4
        ):
            raise HTTPException(429)
        coach_work.enqueue(db, owner, job, coach_work.PDF)
        receipt = db.execute(
            """INSERT INTO private.export_receipts(owner,version,job,paper,sections,digest,omissions)
            VALUES (%s,%s,%s,%s,%s,%s,%s) RETURNING id,expires""",
            (owner, rid, job, body.paper, Jsonb(body.sectionIds), digest(view), view["omissions"]),
        ).fetchone()
    dispatch()
    return dict(**receipt, job=job, omissions=view["omissions"])


def render(row):
    enabled()
    view = projection(reports.saved(row["version"], row["owner"]), row["sections"], row["paper"])
    if digest(view) != row["digest"]:
        raise HTTPException(403)
    try:
        from .document import pdf

        data = pdf(view)
    except (ImportError, ValueError, OSError, KeyError, OverflowError):
        raise HTTPException(503) from None
    if len(data) > 262144:
        raise HTTPException(413)
    return data


def prepare(job):
    with transaction() as db:
        if not coach_work.active(db, job):
            return None
        row = db.execute(
            "SELECT * FROM private.export_receipts WHERE job=%s AND owner=%s AND expires>now()",
            (job["id"], job["owner"]),
        ).fetchone()
    if row:
        return {"hash": sha256(render(row)).hexdigest()}
    return None


@router.get("/exports/{receipt}")
def download(receipt: UUID, owner: Owner):
    # A digest survives serverless handoff. Never persist a copy of the document.
    with transaction(owner) as db:
        row = db.execute(
            """UPDATE private.export_receipts e SET consumed=clock_timestamp()
             FROM private.jobs j WHERE e.id=%s AND e.owner=%s AND e.consumed IS NULL AND e.expires>now()
             AND e.rendered IS NOT NULL AND j.id=e.job AND j.state='COMPLETED' RETURNING e.*""",
            (receipt, owner),
        ).fetchone()
    if not row:
        raise HTTPException(404)
    data = render(row)
    if sha256(data).hexdigest() != row["rendered"]:
        raise HTTPException(409)
    with transaction() as db:
        if not db.execute(
            """SELECT 1 FROM private.codes c JOIN private.export_receipts e ON e.owner=c.id
            WHERE e.id=%s AND NOT c.revoked AND c.expires>now() AND e.expires>now()""",
            (receipt,),
        ).fetchone():
            raise HTTPException(403)
    return Response(
        data,
        media_type="application/pdf",
        headers={
            "Content-Disposition": 'attachment; filename="EchoCore-coach.pdf"',
            "Cache-Control": "private, no-store",
            "Referrer-Policy": "no-referrer",
        },
    )
