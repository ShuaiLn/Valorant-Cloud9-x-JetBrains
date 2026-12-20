"""Expand an immutable sample into independently committed series or map steps."""

import time
from collections import Counter

from fastapi import HTTPException
from psycopg.types.json import Jsonb

from . import cache
from .auth import transaction
from .config import require_starter, settings
from .fusion import digest, norm
from .scopes import load_scope

LABELS = {
    "QUEUED": "Waiting for a worker",
    "FETCHING": "Fetching inputs",
    "VERIFYING": "Verifying inputs",
    "PROCESSING": "Processing",
    "ANALYZING": "Analyzing",
    "WAITING_RETRY": "Waiting to retry",
    "PAUSED_BUDGET": "Paused to protect capacity",
    "COMPLETED": "Completed",
    "PARTIALLY_COMPLETED": "Partially completed",
    "CANCELLED": "Cancelled",
    "FAILED": "Failed",
}
TERMINAL = {"COMPLETED", "PARTIALLY_COMPLETED", "FAILED", "CANCELLED"}


def actions(state):
    if state in {"FAILED", "PARTIALLY_COMPLETED", "CANCELLED"}:
        return ["retry"]
    return [] if state in TERMINAL else ["cancel"]


def plan(scope_id, owner):
    snapshot = load_scope(scope_id, owner)["snapshot"]
    steps = {}
    summary = []
    for team, data in snapshot["teams"].items():
        for module, sample in data["modules"].items():
            summary.append(
                {
                    "team": team,
                    "module": module,
                    "requested": sample["requested"],
                    "selected": len(sample["selected"]),
                    "eligible": sample["eligible"],
                    "reason": sample["reason"],
                }
            )
            for match in sample["selected"]:
                for game in match.get("games") or [None]:
                    key = (match["id"], game, tuple(match.get("mapIds", [])))
                    spec = steps.setdefault(
                        key,
                        {k: match[k] for k in ("id", "names", "source", "version", "date", "evidence")},
                    )
                    spec.update(
                        game=game, map=snapshot["request"]["map_name"], mapIds=match.get("mapIds")
                    )
                    spec.setdefault("samples", {}).setdefault(team, []).append(module)
                    spec.setdefault("requires", {})[module] = sample["features"]
                    spec.setdefault("missing", {}).update(match["missing"])
    if not steps:
        raise HTTPException(422, "No selected matches")
    first = next(iter(steps.values()))
    first["summary"] = summary
    first["shortfall"] = any(item["selected"] < item["requested"] for item in summary)
    return list(steps.values())


def vct(spec):
    if not cache.permitted():
        raise PermissionError
    sid = spec["id"].removeprefix("vct-")
    with transaction() as db:
        row = db.execute(
            """SELECT x AS item FROM private.sample s,
        LATERAL jsonb_array_elements(s.payload) x WHERE revision=%s AND x->>'id'=%s""",
            (spec["version"], sid),
        ).fetchone()
    if not row:
        raise ValueError("Snapshot changed")
    item = row["item"]
    summary = cache.reference_batch(spec["version"], [item])
    maps = {}
    # Reduce bounded round windows. A projected source series fits the 256 KiB source cap.
    for start in range(0, len(item["rounds"]), 25):
        for r in item["rounds"][start : start + 25]:
            if spec.get("mapIds") and str(r[0]) not in spec["mapIds"]:
                continue
            if spec["map"] and norm(r[1]) != norm(spec["map"]):
                continue
            key = str(r[0])
            group = maps.setdefault(key, {"map": r[1], "rounds": 0, "wins": [0, 0]})
            group["rounds"] += 1
            group["wins"][r[3]] += 1
    if not maps:
        raise ValueError("No rounds")
    return {"maps": list(maps.values()), "cache": summary["cache"]}


def historical(spec):
    require_starter()
    from analytics.components import Planner

    from .history import directory

    deadline = time.monotonic() + 38
    idx = directory()
    if idx.rev != spec["version"]:
        raise ValueError("Source changed")
    game = spec["game"]
    features = set().union(*spec["requires"].values())
    aliases = {"snapshots": "kills", "inventory": "kills", "supplement": "utility"}
    modules = {"results"} | {aliases.get(f, f) for f in features} & {
        "players",
        "positions",
        "kills",
        "economy",
        "utility",
    }
    data = Planner(idx).materialize(
        spec["id"],
        sorted(modules | {"quality", "frames", "facts", "utility", "gear"}),
        game,
        deadline=deadline,
    )
    result = data["results"]["maps"][game]
    if not result["verified"]:
        raise ValueError("Unverified game")
    counts = {}
    for module in modules - {"results", "players"}:
        records = data[module]
        counts[module] = sum(len(records[i : i + 256]) for i in range(0, len(records), 256))
    if "players" in modules:
        counts["players"] = len(data["players"].get(game, {}))
    wins = Counter(row[1] for row in result["rounds"])
    meta = next(g for g in idx.games[spec["id"]] if g["game_id"] == game)
    return {
        "maps": [
            {
                "map": meta["map"],
                "rounds": len(result["rounds"]),
                "roundWinsByTeam": dict(wins),
                "observations": counts,
            }
        ],
        "cache": {k: data["cache"][k] for k in ("processed", "reused")},
    }


def current(spec):
    if not settings.local:
        raise PermissionError
    from .history import recent

    match = next(m for m in recent()["matches"] if digest(m) == spec["version"])
    return {
        "scores": [t.get("score") for t in match["teams"]],
        "players": [len(t["players"]) for t in match["teams"]],
    }


def compute(job):
    spec = job["spec"]
    if spec["source"] == "VCT Reference":
        result = vct(spec)
    elif spec["source"] == "GRID Starter":
        result = historical(spec)
    else:
        result = current(spec)
    dependencies = {
        name: {"missing": [f for f in features if f in spec["missing"]]}
        for name, features in spec["requires"].items()
    }
    return {**result, "dependencies": dependencies, "algorithm": "observations-1"}


def record_retry(db, job, reason):
    db.execute(
        """UPDATE private.jobs SET retries=retries||jsonb_build_array(jsonb_build_object(
        'attempt',attempts,'step',step,'reason',%s::text,'at',now())) WHERE id=%s""",
        (reason, job["id"]),
    )


def complete_step(db, job, value):
    jid = job["id"]
    state = (
        "FAILED"
        if value is None
        else "PARTIALLY_COMPLETED"
        if any(d["missing"] for d in value["dependencies"].values())
        else "COMPLETED"
    )
    if job.get("source_version") == "scenario-1" and value is None:
        db.execute("UPDATE private.job_steps SET state='FAILED' WHERE job=%s AND seq=%s",(jid,job["step"]))
        db.execute("""UPDATE private.jobs SET state='FAILED',token=NULL,lease=NULL,
                     changed=clock_timestamp(),failure='Simulation interrupted' WHERE id=%s""",(jid,))
        return
    db.execute(
        """UPDATE private.job_steps SET state=CASE WHEN %s AND result IS NOT NULL THEN 'PARTIALLY_COMPLETED' ELSE %s END,
        result=coalesce(%s,result) WHERE job=%s AND seq=%s""",
        (value is None, state, Jsonb(value) if value else None, jid, job["step"]),
    )
    tally = db.execute(
        """SELECT count(*) AS total,bool_or(coalesce((spec->>'shortfall')::boolean,false)) AS shortfall,count(*) FILTER(WHERE state='COMPLETED') AS complete,
        count(*) FILTER(WHERE result IS NOT NULL) AS saved,min(seq) FILTER(WHERE state='QUEUED') AS next
        FROM private.job_steps WHERE job=%s""",
        (jid,),
    ).fetchone()
    final = (
        "QUEUED"
        if tally["next"] is not None
        else "COMPLETED"
        if tally["complete"] == tally["total"] and not tally["shortfall"]
        else "PARTIALLY_COMPLETED"
        if tally["saved"]
        else "FAILED"
    )
    db.execute(
        """UPDATE private.jobs SET state=%s,token=NULL,lease=NULL,tries=0,
        step=coalesce(%s,step),checkpoint=%s,due=now(),changed=clock_timestamp(),
        failure=CASE WHEN %s::text IN ('FAILED','PARTIALLY_COMPLETED') THEN 'Some observations unavailable' END
        WHERE id=%s""",
        (final, tally["next"], Jsonb(tally), final, jid),
    )


def display(db, row):
    state = row["state"]
    row.update(label=LABELS[state], actions=actions(state))
    kind = row.pop("source_version", None)
    if kind == "scenario-1":
        row["label"]="What-If timing · "+row["label"]
        row["scenario"]=str(row.pop("scope_id"))
        row.update(db.execute("""SELECT count(*) AS total,count(*) FILTER(WHERE state='COMPLETED') AS completed
                        FROM private.job_steps WHERE job=%s""",(row["id"],)).fetchone())
        return row
    if kind in ("coach-ai-1", "coach-pdf-1"):
        row["label"] = ("Report interpretation" if kind=="coach-ai-1" else "Report PDF") + " · " + row["label"]
        if state in TERMINAL:
            row["actions"]=[]
    if row["restricted"]:
        try:
            require_starter()
        except PermissionError:
            return {
                "id": row["id"],
                "changed": row["changed"],
                "created": row["created"],
                "state": state,
                "label": "Source unavailable",
                "actions": [],
            }
    if row["scope_id"]:
        rows = db.execute(
            """SELECT seq,spec,state,result FROM private.job_steps WHERE job=%s ORDER BY seq""",
            (row["id"],),
        ).fetchall()
        row["samples"] = rows[0]["spec"].pop("summary", []) if rows else []
        if (
            rows
            and rows[0]["spec"].pop("shortfall", False)
            and all(r["state"] == "COMPLETED" for r in rows)
        ):
            row["actions"] = []
        row["matches"] = [
            {**r["spec"], "state": r["state"], "result": r["result"], "step": r["seq"]} for r in rows
        ]
        row["completed"] = sum(r["result"] is not None for r in rows)
        row["total"] = len(rows)
    return row
