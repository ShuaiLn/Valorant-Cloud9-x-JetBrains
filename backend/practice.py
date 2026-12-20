"""Authenticated local projections of a pinned experiment. No uploaded inputs or model parameters."""

from typing import Annotated, Literal
from datetime import UTC, datetime

import orjson
from fastapi import APIRouter, Depends, HTTPException
from pydantic import Field

from .auth import access_session
from .config import settings, GRID_END, GRID_REVISION, training_permitted
from .simulation import Strict, unit

router = APIRouter()


class Read(Strict):
    view: Literal["overview", "round", "replay", "routes"]
    ref: int = Field(default=0, ge=0, le=100000, strict=True)
    series: str = Field(default="", max_length=24, pattern=r"^[0-9]*$")
    game: str = Field(default="", max_length=80, pattern=r"^[a-zA-Z0-9-]*$")
    source: str | None = Field(default=None, pattern=r"^-?\d{1,6},-?\d{1,6}$", max_length=16)


def schedules(times, seed=7105):
    # Use common random numbers across alternatives for paired comparison.
    if len(times) < 2 or not all(0 < t <= 120 for t in times):
        return []
    return [times[int(unit(seed, i) * len(times))] for i in range(256)]


def project(req):
    from analytics.practice import KEY, authenticated, partition, load
    from analytics.observed_routes import page

    doc = authenticated()
    if req.view == "routes":
        group = next(g for g in doc["groups"] if g["id"] == req.ref)
        out = page(partition(doc, "graph-" + str(group["id"])), req.source)
        for edge in out["edges"]:
            edge["draws"] = schedules(edge.pop("times"))
        return out
    if req.view == "replay":
        target = [req.series, req.game, req.ref]
        if target not in doc["keys"]:
            return None
        ref = doc["keys"].index(target)
    else:
        pages = load(KEY + "-pages")
        if pages["links"] != doc["hashes"]["index"]:
            raise ValueError("Wrong page set")
        if req.view == "overview":
            return dict(
                stats=doc["stats"],
                catalog=partition(doc, "catalog"),
                rank=partition(doc, "rank"),
                groups=doc["groups"],
                checks=doc["checks"],
                audit=pages["evidence"],
                trained=doc["trainedUntil"],
            )
        ref = req.ref
    sid, game, n = doc["keys"][ref]
    series = partition(doc, "series-" + sid)
    row = next(r for r in series if r["ref"] == ref and r["game"] == game and r["number"] == n)
    if req.view == "replay":
        return dict(
            team=row["teams"][0]["team"],
            events=[{k: e[k] for k in ("id", "before", "after", "delta")} for e in row["events"]],
        )
    history = [r for r in series if r["game"] == game and r["number"] < n and r["utility"]]
    prior = max(history, key=lambda r: r["number"], default=None)
    if row["utility"] and prior:
        row["utility"]["recent"] = dict(
            number=prior["number"], proposal=[c["ability"] for c in prior["utility"]["recorded"][1:]]
        )
    links = partition({"hashes": pages["parts"]}, "page-" + str(ref // 64))[ref % 64]
    return dict(
        row=row, neighbors=links, pattern=partition(doc, "patterns")[row["map"] + "/" + row["patch"]]
    )


@router.post("/practice")
def practice(req: Read, session: Annotated[dict, Depends(access_session)]):
    if (
        not settings.local
        or session.get("tag") != "grid1-participant"
        or not training_permitted("starter", GRID_REVISION, "hackathon-predictive-training")
    ):
        raise HTTPException(403)
    try:
        body = project(req)
        if len(orjson.dumps(body)) > 511 * 1024:
            raise ValueError("Large page")
        now = int(datetime.now(UTC).timestamp())
        end = min(GRID_END, session["code_end"], session["session_end"])
        if now >= end or not training_permitted("starter", GRID_REVISION, "hackathon-predictive-training"):
            raise HTTPException(403)
        return dict(body=body, ttl=min(300, end - now))
    except (KeyError, IndexError, StopIteration, ValueError, PermissionError, OSError, TypeError) as exc:
        raise HTTPException(404) from exc
