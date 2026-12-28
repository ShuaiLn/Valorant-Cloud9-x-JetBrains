"""Immutable evidence references. Rebuild bounded authorized projections on read."""

import json
import re
from collections import defaultdict
from datetime import UTC, datetime
from typing import Literal
from uuid import UUID

from fastapi import APIRouter, HTTPException
from psycopg.types.json import Jsonb
from pydantic import BaseModel, ConfigDict, Field, field_validator

from . import ai, cache, dashboard
from .auth import owner_write, transaction
from .config import POLICY
from .fusion import digest
from .scopes import Owner, load_scope, sample

router = APIRouter()
ALGORITHM = "scouting-1/brief-1"
# Only original project material carries a print grant. New third-party grants
# need independent review, a version pin and a purpose-specific expiry.
GRANTS = {}
PRACTICE = "Match Room practice guide"
EXERCISE = "Match Room synthetic exercise"
EXERCISE_PIN = "synthetic-1"
DRILLS = [
    (
        "Attack",
        "Before committing to a site",
        "Name a caller and a fallback route.",
        "If first contact is lost, pause and check team spacing.",
        "An early commitment can leave another route uncovered.",
    ),
    (
        "Defense",
        "When the first position is challenged",
        "Agree on a support call before rotating.",
        "If the cue is ambiguous, keep a player on the unobserved side.",
        "A premature rotation leaves a gap.",
    ),
    (
        "General",
        "Before confirming purchases",
        "Compare the team budget and next-round plan.",
        "If a teammate cannot join the purchase, discuss a shared saving round.",
        "A split purchase may weaken the following round.",
    ),
]
ACTIONS = {
    "review": "Compare the cited wins and losses before changing the plan.",
    "alternative": "Check whether lineup or opponent differences explain the pattern.",
    "response": "Rehearse the proposed response and its fallback in practice.",
    "trade": "Review the recorded follow-up. Communication and visibility remain unknown.",
    "context": "Compare the player counts with the timing of the call. The event cannot establish positioning or blame.",
}


class Body(BaseModel):
    model_config = ConfigDict(extra="forbid")


class Assembly(Body):
    scopeId: UUID
    kind: Literal["scouting", "counter", "player", "mistakes", "death"] = "scouting"
    module: str | None = Field(None, max_length=60)
    evidenceIds: list[str] = Field(default_factory=list, max_length=60)
    focus: Literal["Attack", "Defense", "General"] = "General"
    practice: bool = False
    synthetic: bool = Field(False, strict=True)

    @field_validator("evidenceIds")
    @classmethod
    def normalize(cls, ids):
        if any(not re.fullmatch(r"/api/v1/evidence/vct-[a-zA-Z0-9_-]{1,96}", k) for k in ids):
            raise ValueError
        return sorted(set(ids))


def granted(section, purpose):
    if section["source"] == EXERCISE:
        return section.get("pin") == EXERCISE_PIN and purpose in {"ai", "print"}
    if section["source"] == PRACTICE:
        return purpose == "print"
    if section["source"] != "VCT Reference":
        return False
    if purpose == "ai" and not POLICY["vct_summary"][5]:
        return False
    return GRANTS.get((section["pin"], purpose), 0) > datetime.now(UTC).timestamp()


def practice():
    return [
        {
            "id": f"guide-{i}",
            "source": PRACTICE,
            "pin": "guide-1",
            "subject": "Team exercise",
            "side": side,
            "map": "Practice",
            "period": "Before play",
            "metric": "Preparation",
            "value": "Discussion prompt",
            "category": "Preparation",
            "trigger": t,
            "response": r,
            "contingency": c,
            "risk": risk,
            "limitation": "General exercise. No historical or predictive claim.",
            "support": [],
            "contrary": [],
            "recurrence": 0,
            "effect": None,
            "unit": None,
        }
        for i, (side, t, r, c, risk) in enumerate(DRILLS)
    ]


def briefing(rows, focus):
    groups = defaultdict(list)
    for row in rows:
        if row["recurrence"] >= 2 and row["effect"] is not None:
            groups[row["map"]].append(row)
    ids = []
    for _, items in sorted(groups.items()):
        units = {r["unit"] for r in items}

        def priority(r, units=units):
            return (
                r["side"] != focus,
                -r["recurrence"],
                -abs(r["effect"]) if len(units) == 1 else 0,
                r["id"],
            )

        ids.extend(r["id"] for r in sorted(items, key=priority)[:3])
    return ids


def exercise(body):
    """Original examples only. Never copy any part of the selected sample into a drill."""
    if body.evidenceIds or body.module not in (None, "Synthetic"):
        raise HTTPException(422)
    rows, refs = [], {}
    # Each tuple records results from three independent fictional practice series.
    cases = [
        (
            "own",
            "Blue attack",
            "Attack",
            (8, 7, 4),
            "Compare the successful entries with the losing series before repeating the opening.",
        ),
        (
            "away",
            "Amber attack",
            "Defense",
            (7, 9, 8),
            "Rehearse holding the second rotation until a teammate confirms the entry.",
        ),
        (
            "budget",
            "Blue after a shared save",
            "General",
            (3, 4, 6),
            "Review the next purchase together and keep a lower-cost option available.",
        ),
        (
            "player",
            "Amber player A on defense",
            "Attack",
            (4, 3, 4),
            "Compare the openings involving player A with rounds played by a different lineup.",
        ),
    ]
    for key, subject, side, wins, response_text in cases:
        if body.kind == "death" or body.kind == "player" and key != "player":
            continue
        if body.kind == "mistakes" and sum(wins) >= 15:
            continue
        drill = next(d for d in DRILLS if d[0] == side)
        splits = {}
        for i, count in enumerate(wins, 1):
            ref = f"{key}-{i}"
            refs[ref] = {
                "series": ref,
                "date": "Exercise",
                "teams": ["Blue", "Amber"],
                "version": EXERCISE_PIN,
            }
            splits[ref] = dashboard.rate(count, 10)
        support = [k for k, v in splits.items() if (v["wins"] - 5) * (sum(wins) - 15) > 0]
        rate = dashboard.rate(sum(wins), 30)
        rows.append(
            {
                "id": key,
                "subject": subject,
                "side": side,
                "metric": "Round wins",
                "values": rate,
                "value": f"{sum(wins)}/30 ({rate['percent']}%)",
                "breakdown": splits,
                "support": support,
                "contrary": [k for k in splits if k not in support],
                "recurrence": len(support),
                "effect": rate["percent"] - 50,
                "unit": "percentage points",
                "trigger": drill[1],
                "response": response_text,
                "contingency": drill[3],
                "risk": drill[4],
                "limitation": "Fictional results. Lineup and opponent differences could explain the split. No causal or player skill estimate.",
            }
        )
    if body.kind == "death":
        event = "drill-round-4"
        refs[event] = {
            "series": event,
            "date": "Exercise",
            "teams": ["Blue", "Amber"],
            "version": EXERCISE_PIN,
        }
        rows.append(
            {
                "id": "follow-up",
                "event": event,
                "subject": "Blue player B / round 4",
                "side": "Defense",
                "metric": "Elimination and follow-up",
                "values": {"ownAliveBefore": 2, "opposingAliveBefore": 3, "followUpSeconds": 4},
                "value": "2 vs 3 before elimination. A teammate answered 4 seconds later.",
                "support": [event],
                "contrary": [],
                "recurrence": 1,
                "effect": None,
                "unit": None,
                "trigger": "When a teammate is eliminated during a numerical disadvantage",
                "response": "Review the timing of the support call with the second player.",
                "contingency": "If support cannot be confirmed, agree on a regroup call.",
                "risk": "The later response does not prove there was an earlier opportunity.",
                "limitation": "One fictional event. Visibility and communication are unknown. No definitive cause or blame.",
            }
        )
    for s in rows:
        s.update(
            source=EXERCISE,
            pin=EXERCISE_PIN,
            map="Training court",
            period="Synthetic drill",
            category="Synthetic",
        )
    if body.practice:
        rows.extend(practice())
    return {
        "algorithm": EXERCISE_PIN,
        "module": "Synthetic",
        "scopeId": str(body.scopeId),
        "kind": body.kind,
        "teams": ["Blue", "Amber"],
        "focus": body.focus,
        "sections": rows,
        "refs": refs,
        "gaps": ["Synthetic exercise only. No selected match data, predictions or historical claims."],
        "brief": briefing(rows, body.focus),
    }


def build(body, owner):
    scope = load_scope(body.scopeId, owner)["snapshot"]
    req = scope["request"]
    if not all(x.startswith("vct:") for x in req["teams"]) or not cache.permitted():
        raise HTTPException(403)
    if body.synthetic:
        return exercise(body)
    module = body.module or req["modules"][0]
    if module not in req["modules"]:
        raise HTTPException(422)
    source, _ = sample()
    if not source:
        raise HTTPException(410)
    pin = source["revision"]
    ref = {"vct-" + m["id"]: {**m, "version": pin} for m in source["payload"]}
    rows, refs, gaps = [], {}, []
    for index, team in enumerate(req["teams"]):
        chosen = scope["teams"][team]["modules"][module]
        entries = chosen["selected"]
        counts = defaultdict(list)
        for m in entries:
            if m["source"] != "VCT Reference" or m["version"] != pin or m["id"] not in ref:
                raise HTTPException(410)
            key = m["evidence"]
            if body.evidenceIds and key not in body.evidenceIds:
                continue
            if m["coverage"]["features"].get("results") == "Conflicting" or {
                "score",
                "map_scores",
            }.intersection(m["coverage"].get("conflicts", [])):
                gaps.append("Conflicting result excluded")
                continue
            try:
                _, _, games, _ = dashboard.project(m, team, ref)
            except (KeyError, ValueError, StopIteration):
                gaps.append("Unresolved result excluded")
                continue
            refs[key] = {"date": m["date"], "series": m["id"], "teams": m["names"], "version": pin}
            for name, _, rounds, _ in games:
                for side in ("General", "Attack", "Defense"):
                    observed = [r for r in rounds if side == "General" or side == r[2]]
                    if observed:
                        counts[name, side].append((key, sum(r[1] for r in observed), len(observed)))
        if len(entries) < chosen["requested"]:
            gaps.append(f"{team[4:]} · incomplete series sample")
        for (name, observed_side), results in sorted(counts.items()):
            wins = sum(x[1] for x in results)
            total = sum(x[2] for x in results)
            metric = dashboard.rate(wins, total)
            side = (
                {"Attack": "Defense", "Defense": "Attack", "General": "General"}[observed_side]
                if index
                else observed_side
            )
            excess = 2 * wins - total
            supporting = sorted({k for k, w, n in results if (2 * w - n) * excess > 0})
            others = sorted({k for k, _, _ in results} - set(supporting))
            dates = sorted(refs[k]["date"] for k, _, _ in results)
            role = "Opponent" if index else "Own team"
            outcome = (
                "more wins than losses"
                if excess > 0
                else "more losses than wins"
                if excess < 0
                else "even results"
            )
            drill = next(d for d in DRILLS if d[0] == side)
            direction = (
                ("Prepare for resistance" if excess > 0 else "Test the opening cautiously")
                if index
                else ("Review what worked" if excess > 0 else "Review lost rounds")
            )
            if not excess:
                direction = "Review both outcomes"
            if body.kind == "counter":
                if len(supporting) < 2:
                    direction = (
                        "Recurrence is unconfirmed. Check another series before adjusting preparation"
                    )
                elif index and excess > 0:
                    direction = {
                        "Attack": "Rehearse a second entry option against the observed defensive results",
                        "Defense": "Practice a delayed rotation against the observed attacking results",
                        "General": "Rehearse a low-resource fallback before committing the next purchase",
                    }[side]
                elif index and excess < 0:
                    direction = {
                        "Attack": "Compare losses with successful defensive holds before testing a faster opening",
                        "Defense": "Review failed attacking rounds before rehearsing a change of tempo",
                        "General": "Review whether the recorded losses persist in a comparable lineup",
                    }[side]
                elif not index and excess > 0:
                    direction = "Retain a successful opening as a practice option. Compare it with a contrary round before relying on it"
                elif not index and excess < 0:
                    direction = "Rehearse the recovery call after a lost opening and compare it with a winning round"
            rows.append(
                {
                    "id": digest([team, name, observed_side])[:20],
                    "source": "VCT Reference",
                    "pin": pin,
                    "category": "Observed",
                    "subject": f"{role} · {team[4:]} · {observed_side}",
                    "map": name,
                    "side": side,
                    "period": dates[0] + " to " + dates[-1],
                    "metric": "Round wins",
                    "values": metric,
                    "breakdown": {k: dashboard.rate(w, n) for k, w, n in results},
                    "value": f"{wins}/{total} ({metric['percent']}%) · {outcome}",
                    "support": supporting,
                    "contrary": others,
                    "recurrence": len(supporting),
                    "effect": metric["percent"] - 50,
                    "unit": "percentage points",
                    "trigger": drill[1],
                    "response": direction + ". " + drill[2],
                    "contingency": drill[3],
                    "risk": drill[4],
                    "limitation": "Descriptive comparison with an even split. Series, lineups and patches may differ. No causal or predictive inference.",
                }
            )
    if body.evidenceIds and set(body.evidenceIds) != set(refs):
        raise HTTPException(422)
    if body.kind == "counter" and len(req["teams"]) < 2:
        gaps.append("Opponent missing. Only own-team preparation is available.")
    if body.kind in ("player", "death"):
        rows = []
        gaps.append(
            "No eligible individual event evidence in this projection. Open the authorized on-device analysis."
        )
    if body.kind == "mistakes":
        rows = [r for r in rows if r["effect"] < 0]
        gaps.append("Review prompts only. Losses cannot establish a mistake.")
    if body.practice:
        rows.extend(practice())
    if len(rows) > 60:
        raise HTTPException(413)
    gaps.append(
        "Player, economy, equipment, utility, composition, positions and verified video links require separate evidence."
    )
    return {
        "algorithm": ALGORITHM,
        "module": module,
        "scopeId": str(body.scopeId),
        "kind": body.kind,
        "teams": [t[4:] for t in req["teams"]],
        "focus": body.focus,
        "sections": rows,
        "refs": refs,
        "gaps": list(dict.fromkeys(gaps)),
        "brief": briefing(rows, body.focus),
    }


def response(report, row, owner, cached):
    version = row["id"]
    with transaction() as db:
        current = ai.settings_row(db)
        p, terms, reason, _ = ai.limits(current)
        known = db.execute(
            """SELECT i.selections,r.model FROM private.ai_interpretations i
            JOIN private.ai_requests r ON i.request=r.id WHERE i.owner=%s AND i.version=%s
            AND r.environment=private.worker_environment() AND r.fingerprint=%s AND r.state='accepted'""",
            (owner, version, ai.fingerprint(version, p)),
        ).fetchone()
    allowed = [s for s in report["sections"] if granted(s, "ai")]
    if not allowed:
        reason = "No external AI permission for this evidence"
    elif terms and terms.owner and terms.owner != str(owner):
        reason = "No generation budget for this access code"
    if known and p.cache:
        for section in allowed:
            action = known["selections"].get(section["id"])
            if action in ACTIONS:
                section["interpretation"] = ACTIONS[action]
                section["model"] = known["model"]
    return dict(
        **report,
        id=str(version),
        created=row["created"].isoformat(),
        expires=row["expires"].isoformat(),
        cached=cached,
        revision=current["revision"],
        reason=reason,
        printable=[s["id"] for s in report["sections"] if granted(s, "print")],
    )


@router.post("/reports/assemble")
def assemble(body: Assembly, owner: Owner):
    report = build(body, owner)
    manifest = body.model_dump(mode="json")
    if not body.synthetic:
        manifest.pop("synthetic")  # Preserve digests of previously saved versions.
    manifest["module"] = report["module"]
    if set(manifest["evidenceIds"]) == set(report["refs"]):
        manifest["evidenceIds"] = []
    token = digest([manifest, report])
    with transaction() as controls:
        max_versions = ai.Policy(**ai.settings_row(controls)["policy"]).versions
    with owner_write(owner) as db:
        db.execute(
            """INSERT INTO private.ai_reports(owner,scope,kind) VALUES (%s,%s,%s)
                   ON CONFLICT DO NOTHING""",
            (owner, body.scopeId, body.kind),
        )
        db.execute("SELECT pg_advisory_xact_lock(hashtext(%s))", ("report:" + str(body.scopeId),))
        group = db.execute(
            """SELECT id FROM private.ai_reports WHERE owner=%s AND scope=%s AND kind=%s
                    """,
            (owner, body.scopeId, body.kind),
        ).fetchone()["id"]
        versions = db.execute(
            "SELECT id,digest,created,expires,expires>now() live FROM private.report_versions WHERE report=%s ORDER BY created DESC",
            (group,),
        ).fetchall()
        row = next((r for r in versions if r["digest"] == token), None)
        cached = bool(row)
        if row and not row["live"]:
            raise HTTPException(410)
        if not row:
            if len(versions) >= max_versions:
                raise HTTPException(429)
            row = db.execute(
                """INSERT INTO private.report_versions(owner,report,prior,digest,manifest)
                   VALUES (%s,%s,%s,%s,%s) RETURNING id,created,expires""",
                (owner, group, versions[0]["id"] if versions else None, token, Jsonb(manifest)),
            ).fetchone()
            db.executemany(
                "INSERT INTO private.report_sections VALUES (%s,%s,%s,%s,%s,%s)",
                [
                    (
                        owner,
                        row["id"],
                        i,
                        s["category"],
                        Jsonb(s["support"] + s["contrary"]),
                        Jsonb([s["id"], s["metric"]]),
                    )
                    for i, s in enumerate(report["sections"])
                ],
            )
            db.executemany(
                "INSERT INTO private.briefing_items VALUES (%s,%s,%s,%s)",
                [
                    (owner, row["id"], i, report["brief"].index(s["id"]))
                    for i, s in enumerate(report["sections"])
                    if s["id"] in report["brief"]
                ],
            )
    return response(report, row, owner, cached)


@router.get("/reports/recent")
def recent(owner: Owner):
    if not cache.permitted():
        return []
    with transaction(owner) as db:
        return db.execute(
            """SELECT r.scope, max(v.created) created FROM private.ai_reports r
                JOIN private.report_versions v ON v.report=r.id WHERE r.owner=%s AND v.expires>now()
                GROUP BY r.scope ORDER BY created DESC LIMIT 12""",
            (owner,),
        ).fetchall()


@router.get("/reports")
def history(scopeId: UUID, owner: Owner):
    load_scope(scopeId, owner)
    with transaction(owner) as db:
        return db.execute(
            """SELECT v.id,v.created,r.kind,v.manifest->>'focus' focus, v.manifest->'synthetic' synthetic FROM private.report_versions v
          JOIN private.ai_reports r ON r.id=v.report WHERE v.owner=%s AND r.scope=%s AND v.expires>now()
          ORDER BY v.created DESC LIMIT 120""",
            (owner, scopeId),
        ).fetchall()


@router.get("/reports/{version}")
def saved(version: UUID, owner: Owner):
    with transaction(owner) as db:
        row = db.execute(
            "SELECT * FROM private.report_versions WHERE id=%s AND owner=%s AND expires>now()",
            (version, owner),
        ).fetchone()
    if not row:
        raise HTTPException(404)
    report = build(Assembly(**row["manifest"]), owner)
    if digest([row["manifest"], report]) != row["digest"]:
        raise HTTPException(410)
    return response(report, row, owner, True)


@router.get("/reports/{version}/briefing")
def brief(version: UUID, owner: Owner):
    report = saved(version, owner)
    sections = {s["id"]: s for s in report["sections"]}
    report["sections"] = [sections[key] for key in report["brief"]]
    return report


def package(report, policy, event=None):
    if report["kind"] == "death":
        ids = {s.get("event") for s in report["sections"] if granted(s, "ai")}
        if len(ids) != 1 or None in ids or (event is not None and event not in ids):
            raise HTTPException(403)
        event = next(iter(ids))
    facts = []
    for s in report["sections"]:
        if not granted(s, "ai") or event and s.get("event") != event:
            continue
        facts.append(
            {
                "id": s["id"],
                "side": s["side"],
                "metric": s["metric"],
                "values": s["values"],
                "recurrence": s["recurrence"],
                "contrary": len(s["contrary"]),
                "limited": True,
            }
        )
    if not facts:
        raise HTTPException(403)
    schema = {
        "type": "object",
        "additionalProperties": False,
        "required": ["claims"],
        "properties": {
            "claims": {
                "type": "array",
                "items": {
                    "type": "object",
                    "additionalProperties": False,
                    "required": ["id", "action"],
                    "properties": {
                        "id": {"type": "string", "enum": [s["id"] for s in facts]},
                        "action": {
                            "type": "string",
                            "enum": ["trade", "context"]
                            if event
                            else ["review", "alternative", "response"],
                        },
                    },
                },
            }
        },
    }
    return {
        "model": policy.model,
        "max_output_tokens": policy.output,
        "store": False,
        "instructions": (
            "Select trade to review a recorded follow-up or context to discuss the player counts. Never infer cause."
            if event
            else "Choose one action per fact. Use alternative for contrary results, response to rehearse a fallback, or review to compare outcomes. Never infer cause."
        ),
        "input": json.dumps({"kind": report["kind"], "facts": facts}),
        "text": {
            "format": {"type": "json_schema", "name": "coaching", "strict": True, "schema": schema}
        },
    }


def validate_choices(raw, payload):
    if raw["status"] != "completed" or not re.fullmatch(
        re.escape(payload["model"]) + r"(-\d{4}-\d{2}-\d{2})?", raw["model"]
    ):
        raise ValueError
    content = [part for item in raw["output"] if item["type"] == "message" for part in item["content"]]
    if len(content) != 1 or content[0]["type"] != "output_text":
        raise ValueError

    def unique_fields(pairs):
        if len(dict(pairs)) != len(pairs):
            raise ValueError
        return dict(pairs)

    result = json.loads(content[0]["text"], object_pairs_hook=unique_fields)
    props = payload["text"]["format"]["schema"]["properties"]["claims"]["items"]["properties"]
    if (
        not isinstance(result, dict)
        or set(result) != {"claims"}
        or not isinstance(result["claims"], list)
    ):
        raise ValueError
    selections = {}
    for c in result["claims"]:
        if (
            not isinstance(c, dict)
            or set(c) != set(props)
            or c["id"] in selections
            or any(c[k] not in props[k]["enum"] for k in props)
        ):
            raise ValueError
        selections[c["id"]] = c["action"]
    if not selections:
        raise ValueError
    return selections


class Generate(Body):
    versionId: UUID
    revision: int
    confirm: Literal[True]

    @field_validator("confirm", mode="before")
    @classmethod
    def explicit(cls, value):
        if value is not True:
            raise ValueError
        return value


@router.post("/reports/generate", status_code=202)
def generate(body: Generate, owner: Owner):
    from .coach_work import submit_ai

    return submit_ai(body, owner, None)


@router.post("/deaths/{event}/explain", status_code=202)
def explain(event: str, body: Generate, owner: Owner):
    from .coach_work import submit_ai

    return submit_ai(body, owner, event)
