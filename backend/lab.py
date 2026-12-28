"""Phase 7 interfaces. Manual versions have no search cursor and never enter history."""

from datetime import datetime, UTC
from typing import Annotated, Literal
from uuid import UUID, uuid4

from fastapi import APIRouter, Depends, HTTPException, Query
from psycopg.types.json import Jsonb
from pydantic import Field

from . import resources
from .auth import transaction, access_session, owner_write
from .config import settings, GRID_REVISION
from .forecast import TASKS, card, validated_score, swing
from .fusion import digest
from .simulation import ALGORITHM, RULES, Snapshot, Strict, chunk, aggregate, paired

router = APIRouter()
Session = Annotated[dict, Depends(access_session)]
KIND = "scenario-1"


def local_data(session, inputs=False):
    if not settings.local or session["tag"] != "grid1-participant":
        return None
    from analytics.cohort import load

    try:
        return load("phase7-input" if inputs else "phase7-registry")
    except (PermissionError, OSError, ValueError, KeyError):
        return None


def cards(session):
    registry = local_data(session)
    if not registry:
        return [card(t, reason="Local participant evaluation only") for t in TASKS]
    from analytics.cohort import load

    try:
        from analytics.coverage_study import describe

        summary = describe(load("phase7-summary-2"))
        if summary["revision"] == GRID_REVISION and summary["release"] is False:
            for task, item in summary["cards"].items():
                if task in TASKS:
                    registry["cards"][task] = {
                        **card(task, item["series"], item["rows"], item["reason"]),
                        "version": summary["version"],
                    }
    except (PermissionError, OSError, ValueError, KeyError):
        pass
    return [{k: v for k, v in c.items() if k in card(t)} for t, c in registry["cards"].items()]


@router.get("/models/{task}/validation")
def validation(task: str, session: Session):
    if task == "all":
        return cards(session)
    if task not in TASKS:
        raise HTTPException(404)
    return next(c for c in cards(session) if c["task"] == task)


@router.get("/maps/{map_id}/navigation")
def navigation(map_id: str, session: Session):
    return dict(
        rules=RULES,
        precision="Timing only",
        edges=[],
        map=map_id,
        verified=False,
        reason="No independently calibrated historical floor or verified movement graph.",
    )


@router.get("/analysis/{scope}/predictions")
def predictions(scope: UUID, session: Session):
    from .scopes import load_scope

    selected = load_scope(scope, session["owner"])["snapshot"]
    registry = local_data(session)
    output = []
    if registry and registry.get("release") is True:
        data = local_data(session, True)
        if data:
            allowed = selection(selected, data)
            for row in data["rows"]:
                if row["series"] not in allowed or row["game"] not in allowed[row["series"]]:
                    continue
                values = validated_score(registry, row["task"], row, datetime.now(UTC).timestamp())
                if values is not None:
                    output.append(dict(task=row["task"], id=row["id"], cut=row["cut"], values=values))
                if len(output) >= 100:
                    break
    return dict(scope=scope, models=cards(session), predictions=output, swing=None)


def selection(snapshot, data):
    games = {}
    for group in snapshot["teams"].values():
        for sample in group["modules"].values():
            for m in sample["selected"]:
                if (
                    m["source"] == "GRID Starter"
                    and m["id"] in data["sources"]
                    and m["version"] == GRID_REVISION
                ):
                    games.setdefault(m["id"], set()).update(m.get("games") or [])
    return games


@router.get("/analysis/{scope}/tactics")
def tactics(scope: UUID, session: Session):
    from .scopes import load_scope

    snapshot = load_scope(scope, session["owner"])["snapshot"]
    data = local_data(session, True)
    if not data:
        return dict(highlights=[], maps=[], reason="Local participant access required")
    allowed = selection(snapshot, data)
    registry = local_data(session)
    now = datetime.now(UTC).timestamp()
    events = [e for e in data["events"] if e["series"] in allowed and e["game"] in allowed[e["series"]]]
    selected_maps = {
        (r["series"], r["map"], r["patch"])
        for r in data["rows"]
        if r["game"] in allowed.get(r["series"], set())
    }
    maps = [m for m in data["styles"] if (m["series"], m["map"], m["patch"]) in selected_maps]
    # Attach the exact event states already present in the private feature shard.
    prefix = {
        (r["series"], r["id"]): r
        for r in data["rows"]
        if r["task"] == "round" and r["series"] in allowed
    }
    for e in events[:20]:
        sides = [prefix.get((e["series"], e["event"] + "/" + stage)) for stage in ("before", "after")]
        before, after = [validated_score(registry, "round", row, now) if row else None for row in sides]
        e["swing"] = swing(before, after)
        e["observations"] = [
            dict(stage=stage, margin=r["x"][0], alive=r["x"][1], loadout=r["x"][2])
            for stage in ("before", "after")
            if (r := prefix.get((e["series"], e["event"] + "/" + stage)))
        ]
    return dict(
        highlights=events[:20],
        total=len(events),
        maps=maps,
        reason="Unverified site labels and roles"
        if maps
        else "No pinned training records for this selection",
    )


class Edit(Strict):
    snapshot: Snapshot
    parent: UUID | None = None


def version(db, owner, vid):
    raw = db.execute(
        """SELECT snapshot FROM private.analysis_scopes WHERE id=%s AND owner=%s
       AND request->>'namespace'=%s AND request->>'environment'=%s""",
        (vid, owner, KIND, settings.environment),
    ).fetchone()
    if not raw:
        raise HTTPException(404)
    v = raw["snapshot"]
    if v["rules"] != RULES or digest(v["state"]) != v["hash"]:
        raise HTTPException(410)
    return v


def write(edit, session, root=None):
    owner = session["owner"]
    state = edit.snapshot.model_dump(mode="json")
    if bool(edit.parent) != bool(root):
        raise HTTPException(422)
    vid = uuid4()
    with owner_write(owner) as db:
        parent = version(db, owner, edit.parent) if edit.parent else None
        if parent and (
            parent["root"] != str(root) or parent["state"]["reference"] != state["reference"]
        ):
            raise HTTPException(409)
        db.execute("SELECT pg_advisory_xact_lock(hashtext(%s))", (str(owner),))
        recent = db.execute(
            """SELECT count(*) n FROM private.analysis_scopes
          WHERE owner=%s AND request->>'namespace'=%s AND created>now()-interval '1 day'""",
            (owner, KIND),
        ).fetchone()
        if recent["n"] >= 100:
            raise HTTPException(429)
        result = dict(
            root=str(root or vid),
            version=str(vid),
            state=state,
            hash=digest(state),
            rules=RULES,
            parent=str(edit.parent) if edit.parent else None,
            changes=[k for k in state if parent and parent["state"][k] != state[k]],
        )
        db.execute(
            """INSERT INTO private.analysis_scopes(id,owner,parent,request,snapshot)
            VALUES(%s,%s,%s,%s,%s)""",
            (
                vid,
                owner,
                edit.parent,
                Jsonb(dict(namespace=KIND, environment=settings.environment)),
                Jsonb(result),
            ),
        )
    return result


@router.post("/scenarios")
def create(edit: Edit, session: Session):
    return write(edit, session)


@router.post("/scenarios/{root}/versions")
def revise(root: UUID, edit: Edit, session: Session):
    return write(edit, session, root)


@router.get("/scenarios")
def versions(session: Session):
    with transaction(session["owner"]) as db:
        return db.execute(
            """SELECT id,snapshot->>'root' AS root,created FROM private.analysis_scopes
            WHERE owner=%s AND request->>'namespace'=%s AND request->>'environment'=%s
            ORDER BY created DESC LIMIT 40""",
            (session["owner"], KIND, settings.environment),
        ).fetchall()


@router.get("/scenarios/{root}/versions/{vid}")
def read(root: UUID, vid: UUID, session: Session):
    with transaction(session["owner"]) as db:
        v = version(db, session["owner"], vid)
    if v["root"] != str(root):
        raise HTTPException(404)
    return v


@router.get("/scenarios/{vid}/neighbors")
def neighbors(vid: UUID, session: Session, tier: int = Query(1, ge=1, le=4)):
    with transaction(session["owner"]) as db:
        v = version(db, session["owner"], vid)
    state = v["state"]
    data = local_data(session, True)
    # A recorded game start and last outcome qualify a historical filter, never a clock-aligned neighbor.
    cutoff = int(datetime.fromisoformat(state["reference"]).replace(tzinfo=UTC).timestamp() * 1000)
    end = {sid: t for _, t, sid in data["dates"]} if data else {}
    examples = []
    if data and tier == 4:
        for m in sorted(data["styles"], key=lambda m: -m["start"]):
            if (
                end[m["series"]] < cutoff
                and m["map"].casefold() == state["map"].casefold()
                and m["patch"] == state["patch"]
            ):
                examples.append(m)
    return dict(
        mode="Historical map filters",
        examples=examples[:20],
        tier=tier,
        reason="No verified decision clock or blinded comparison labels. Professional references require tier 4.",
    )


class Prediction(Strict):
    version: UUID
    task: str


@router.post("/predictions")
def predict(body: Prediction, session: Session):
    with transaction(session["owner"]) as db:
        version(db, session["owner"], body.version)
    if body.task not in TASKS:
        raise HTTPException(422)
    return dict(
        id=f"{body.version}.{body.task}",
        version=body.version,
        model=validation(body.task, session),
        prediction=None,
    )


@router.get("/predictions/{vid}.{task}")
def prediction(vid: UUID, task: str, session: Session):
    return predict(Prediction(version=vid, task=task), session)


class Run(Strict):
    version: UUID
    request_key: UUID
    budget: Literal[64, 256, 1024]
    horizon: int = Field(ge=1, le=20, strict=True)
    seed: int = Field(ge=0, lt=2**31, strict=True)
    mode: Literal["manual-timing"]


@router.post("/simulations", status_code=202)
def submit(body: Run, session: Session):
    from .jobs import dispatch

    owner = session["owner"]
    with owner_write(owner) as db:
        v = version(db, owner, body.version)
        if v["state"]["remaining"] < body.horizon:
            raise HTTPException(422)
        params = {
            **body.model_dump(mode="json"),
            "rules": RULES,
            "algorithm": ALGORITHM,
            "hash": v["hash"],
        }
        key = digest(params)
        job = db.execute(
            """INSERT INTO private.jobs(owner,request_key,source_version,scope_id)
           VALUES(%s,%s,%s,%s) ON CONFLICT(environment,owner,request_key) DO NOTHING RETURNING id,state""",
            (owner, body.request_key, KIND, body.version),
        ).fetchone()
        if not job:
            prior = db.execute(
                """SELECT j.id,j.state FROM private.jobs j JOIN private.job_steps s ON s.job=j.id
              WHERE j.owner=%s AND j.request_key=%s AND j.source_version=%s AND s.seq=0 AND s.spec->>'key'=%s""",
                (owner, body.request_key, KIND, key),
            ).fetchone()
            if not prior:
                raise HTTPException(409)
            return prior
        db.executemany(
            "INSERT INTO private.job_steps(job,seq,spec) VALUES(%s,%s,%s)",
            [
                (job["id"], i, Jsonb(dict(params=params, key=key, first=i * 32)))
                for i in range(body.budget // 32)
            ],
        )
        db.execute("SELECT set_config('match.internal','on',true)")
        if not resources.check(db, job["id"], body.budget // 32, False):
            job["state"] = "PAUSED_BUDGET"
    dispatch()
    return job


def compute(job):
    from .coach_work import active

    spec = job["spec"]
    params = spec["params"]
    if (
        params["algorithm"] != ALGORITHM
        or spec["key"] != digest(params)
        or spec["first"] != 32 * job["step"]
    ):
        raise ValueError("Stale simulation")
    with transaction() as db:
        if not active(db, job):
            raise ValueError("Inactive run")
    with transaction(job["owner"]) as db:
        v = version(db, job["owner"], job["scope_id"])
    if v["hash"] != params["hash"] or params["rules"] != RULES:
        raise ValueError("Stale scope")
    return chunk(v["state"], params["seed"], spec["first"], spec["first"] + 32, params["horizon"])


def outcome(jid, session):
    owner = session["owner"]
    with transaction(owner) as db:
        j = db.execute(
            "SELECT state,scope_id FROM private.jobs WHERE id=%s AND owner=%s AND source_version=%s",
            (jid, owner, KIND),
        ).fetchone()
        if not j:
            raise HTTPException(404)
        v = version(db, owner, j["scope_id"])
        rows = db.execute(
            "SELECT spec,state,result FROM private.job_steps WHERE job=%s ORDER BY seq", (jid,)
        ).fetchall()
    params = rows[0]["spec"]["params"]
    if params["algorithm"] != ALGORITHM or params["hash"] != v["hash"]:
        raise HTTPException(410)
    results = [r["result"] for r in rows if r["state"] == "COMPLETED"]
    if any(r["first"] != i * 32 for i, r in enumerate(results)):
        raise HTTPException(409)
    result = aggregate(results, params["budget"])
    from .simulation import readiness

    planning = bool(v["state"].get("reservations"))
    if planning:
        result["reason"] = (
            "Hypothetical reservations only. Readiness checks life, charges and deadline. "
            "No actual casts, cooldowns, placement, combat or outcome modeled."
        )
    return dict(
        planning=planning,
        readiness=readiness(v["state"], params["horizon"])
        if planning and j["state"] == "COMPLETED"
        else None,
        id=str(jid),
        state=j["state"],
        version=v["version"],
        root=v["root"],
        seed=params["seed"],
        horizon=params["horizon"],
        changes=v["changes"],
        **result,
    ), [key for r in results for key in r["keys"]]


@router.get("/simulations/{jid}")
def status(jid: UUID, session: Session):
    return outcome(jid, session)[0]


@router.get("/simulations/{jid}/windows")
def window(
    jid: UUID, session: Session, start: int = Query(0, ge=0, le=20), end: int = Query(20, ge=0, le=20)
):
    if start > end:
        raise HTTPException(422)
    result = status(jid, session)
    for a in result["alternatives"]:
        a["trace"] = [e for e in a["trace"] if start <= e["time"] <= end]
    return result


class Pair(Strict):
    baseline: UUID
    alternative: UUID


@router.post("/scenarios/compare")
def compare(body: Pair, session: Session):
    a, x = outcome(body.baseline, session)
    b, y = outcome(body.alternative, session)
    if (
        a["version"] == b["version"]
        or a["state"] != "COMPLETED"
        or any(a[k] != b[k] for k in ("root", "seed", "requested", "horizon", "state"))
    ):
        raise HTTPException(409)

    from .simulation import compare_deadlines

    def cues(keys):
        return ["Cue" if k in {"Ready", "Incomplete", "Unavailable"} else k for k in keys]

    return dict(
        baseline=a,
        alternative=b,
        cue=paired(cues(x), cues(y), "Cue"),
        deadlines=compare_deadlines(a["readiness"], b["readiness"]),
        ready=paired(x, y, "Ready") if a["planning"] and b["planning"] else None,
        winProbability=None,
    )


@router.post("/simulations/{jid}/interpretations")
def interpretation(jid: UUID, session: Session):
    status(jid, session)
    raise HTTPException(403, "No validated scenario forecast or generation authorization")


@router.get("/simulations/{jid}/briefing")
def briefing(jid: UUID, session: Session):
    result, keys = outcome(jid, session)
    if result["state"] != "COMPLETED" or result["remaining"] or not keys:
        raise HTTPException(409)
    if result["planning"]:
        return dict(
            version=result["version"],
            evidence=result["digest"],
            kind="manual",
            winProbability=None,
            trigger="Check each planned charge before the call.",
            body=f"{keys.count('Ready')} of {len(keys)} draws met every reservation. "
            f"{keys.count('Unavailable')} lacked a living participant or sufficient charges. "
            f"{keys.count('Incomplete') + keys.count('Waiting')} missed the deadline.",
            limits=result["reason"],
            export=False,
            interpretation=False,
        )
    return dict(
        version=result["version"],
        evidence=result["digest"],
        kind="manual",
        winProbability=None,
        trigger=f"Review the call at {result['horizon']} seconds.",
        body=f"The cue arrived by the deadline in {keys.count('Cue')} of {len(keys)} simulated draws. "
        "If the call comes later, rehearse the fallback separately.",
        limits="Uniform hypothetical delay only. No game outcome, causal effect or validated strategy.",
        export=False,
        interpretation=False,
    )
