"""Offline AT-TEND registration audit. Only aggregate diagnostics leave the private cache."""

import json
import math
import re
import subprocess
import sys
from collections import Counter
from pathlib import Path

import orjson

from analytics.store import active_budget, read
from analytics.stream import initial, lines, normalize, position
from backend.config import require_starter
from backend.scopes import Budget
from benchmarks import overlay_screen as overlay
from benchmarks import phase5_evidence as support
from benchmarks.heatmap_inventory import inputs


def check(ok):
    if not ok:
        raise ValueError("AT-TEND historical input or reference mismatch")


def projection(pin, xy, totals, checks):
    mx, my, ox, oy = pin["transform"]
    x, y = xy
    u, v = ox + mx * y, oy + my * x
    err = math.dist((x, y), ((v - oy) / my, (u - ox) / mx)) * max(mx, -my)
    check(math.isfinite(err) and err <= 1e-6)
    totals["maxScaledInverse"] = max(totals["maxScaledInverse"], err)
    checks.append([pin["name"], x, y, u, v])
    totals["points"] += 1
    totals["outside"] += int(not (0 <= u <= 1 and 0 <= v <= 1))


def freeze(idx, sid, roster, cached, pins, totals, checks):
    # A contemporaneous full inventory only. No interpolation, carried state,
    # equipped-only inference, or association by shared timestamp.
    state = initial()
    state["frameHashes"] = {}
    checked = set()
    with lines(idx, idx.events[sid]) as stream:
        for n, line in enumerate(stream):
            if n % 256 == 0:
                require_starter()
                active_budget.get().check()
            row = orjson.loads(line)
            check(row.get("seriesId") == sid)
            for _, ms, event in normalize(state, row):
                st = event.get("seriesState") or {}
                g = (st.get("games") or [{}])[-1]
                gid = g.get("id")
                if gid not in roster or st.get("valid") is False:
                    continue
                game, people = roster[gid]
                if state["session"] != int(game["session"]):
                    continue
                if state["map"] != gid:
                    state.update(map=gid, round=None)
                for seg in g.get("segments") or []:
                    if seg["type"] == "round":
                        state["round"] = seg["sequenceNumber"]
                if event["type"] != "round-ended-freezetime":
                    continue
                totals["freeze"] += 1
                if event.get("includesFullState") is not True:
                    continue
                part = cached["data"][gid]
                key = gid, state["round"]
                check(part["patch"] == [game["patch"]] and key not in checked)
                checked.add(key)
                times = part["rounds"][str(state["round"])]["freeze"]
                check(len(times) == 1 and times[0][0] == ms)
                members = {p["player_id"]: p["team_id"] for p in people}
                seen = set()
                for team in g["teams"]:
                    check(
                        team["side"] in ("attacker", "defender")
                        and times[0][1][team["id"]] == team["side"]
                    )
                    for p in team["players"]:
                        check(p["id"] not in seen and members[p["id"]] == team["id"])
                        seen.add(p["id"])
                        items = (p.get("inventory") or {}).get("items") or []
                        op = any(
                            not it.get("deleted")
                            and (it.get("name") or "").casefold() == "operator"
                            and type(it.get("quantity")) is int
                            and it["quantity"] == 1
                            for it in items
                        )
                        xy = position(p.get("position"))
                        totals["custody"] += int(op)
                        if xy is None:
                            continue
                        projection(pins[game["map"]], xy, totals, checks)
                        totals["z"] += int("z" in p["position"])
                        if op:
                            totals[team["side"]] += 1
                check(seen == members.keys())
                totals["full"] += 1
    check(not state["anomalies"].get("conflict"))
    totals["games"] += len({gid for gid, _ in checked})


def audit(catalog):
    require_starter()
    check(catalog.drive.upper() == "D:" and catalog.is_file())
    groups, archived = inputs()
    idx = overlay.Index(rev=overlay.PIN, store=overlay.Offline())
    valid, _, _ = support.inventory(idx)
    planner = overlay.Planner(idx)

    def partition(sid, kind, method):
        require_starter()
        key = overlay.digest([overlay.PIN, method, idx.version(sid), valid[sid]])
        block = overlay.read_chunk(planner.path(sid, kind, key))
        check(block is not None)
        return block

    root = overlay.ROOT
    catalog_pins = json.loads((root / "overlay-catalog.json").read_bytes())
    changes = json.loads((root / "map-changes.json").read_bytes())
    ref = json.loads(catalog.read_bytes())
    build = ref["version"]
    pins = {p["name"]: p for p in catalog_pins["maps"]}
    check(
        build == catalog_pins["version"]
        and catalog_pins["revision"] == overlay.PIN
        and catalog_pins["source"] == "GRID Starter"
        and pins.keys() == groups.keys()
        and len(pins) == len(catalog_pins["maps"])
    )
    maps = {}
    for m in ref["maps"]:
        name = m["displayName"].casefold()
        if name in pins and m["uuid"] == pins[name]["uuid"]:
            check(name not in maps and m["mapUrl"] == pins[name]["mapUrl"])
            maps[name] = m
    cursor = (
        idx.store.root
        / "checkpoints"
        / (overlay.digest([overlay.PIN, support.METHOD, "50"]) + ".cursor")
    )
    plan = read(cursor, {})
    ids = plan["initial"] + plan["extra"]
    check(plan["revision"] == overlay.PIN and len(ids) == len(set(ids)) == 50)
    blocks = {sid: partition(sid, "phase5-support", support.METHOD) for sid in ids}
    counts, baseline, _ = support.summarize(blocks, valid)
    missing = {
        (n, p)
        for n in groups
        for p in groups[n]
        if n + "/" + p not in archived and not overlay.changed(n, p, build, changes)
    }
    anchors = {}
    tasks = list(overlay.plan(idx, valid, missing))
    for sid, keys in tasks:
        part = partition(sid, "overlay-screen", overlay.METHOD)
        for k in keys:
            anchors[k] = part["data"]["/".join(k)]
    check(anchors.keys() == missing)

    def evaluate(rows):
        return {
            n + "/" + p: overlay.evaluate(build, maps[n], p, values) for (n, p), values in rows.items()
        }

    extra = evaluate(anchors)
    check(overlay.digest(extra) == "f80aa7ecafcda3d4b3ba890b039e2daa28afa56c68ca3bc30dbb67cd82df65ff")
    check(evaluate(baseline) == archived)
    records = archived | extra
    stats = Counter()
    diagnostics = Counter()
    checks = []
    for name, patches in groups.items():
        pin = pins[name]
        check(re.fullmatch("[0-9a-f]{64}", pin["sha256"]))
        eligible, conflicts = set(), set()
        for patch in patches:
            stats["pairs"] += 1
            changed = overlay.changed(name, patch, build, changes)
            stats["changed"] += int(changed)
            row = records.get(name + "/" + patch)
            if not row:
                check(changed)
                continue
            check(
                row["source"] == "GRID Starter"
                and row["catalog"] == build
                and row["patch"] == patch
                and row["uuid"] == pin["uuid"]
                and row["catalogScale"] + row["catalogOrigin"] == pin["transform"]
            )
            check(
                not row["floor"]
                and not row["verifiedHistoricalUnits"]
                and row["independentPairedError"] is None
                and not row["overlay"]
            )
            check(
                row["catalogAxes"] == "Horizontal +Y, vertical −X"
                and row["controls"] >= 3
                and row["holdouts"]
                and row["metadata"]
                and row["arithmetic"] <= 1e-6
                and row["inverse"] * max(map(abs, row["catalogScale"])) <= 1e-6
            )
            stats["screened"] += 1
            stats["samePatch"] += int(row["samePatch"])
            stats["acrossChange"] += int(changed)
            stats["maxCatalogForward"] = max(stats["maxCatalogForward"], row["arithmetic"])
            stats["maxCatalogInverse"] = max(
                stats["maxCatalogInverse"], row["inverse"] * max(map(abs, row["catalogScale"]))
            )
            axes, scales = row["orientationDiscrepancies"], row["decimalScaleDiscrepancies"]
            check(len(axes) == 8 and len(scales) == 5 and scales[2] < min(scales[:2] + scales[3:]))
            check(row["spawns"] and row["plants"] and not row["outside"])
            stats["spawns"] += row["spawns"]
            stats["plants"] += row["plants"]
            if axes[0] >= min(axes[1:]):
                conflicts.add(patch)
                stats["conflictAcrossChange"] += int(changed)
            elif not changed:
                eligible.add(patch)
            for _, starts, plants in (anchors if (name, patch) in anchors else baseline)[name, patch]:
                for point in [p for _, p in starts] + plants:
                    projection(pin, point, diagnostics, checks)
        # Reference art is independently pinned even on maps with no compatible patches.
        check(
            sorted(eligible) == sorted(pin["patches"]) and sorted(conflicts) == sorted(pin["conflicts"])
        )
        stats["screenEligible"] += len(eligible)
        stats["conflicts"] += len(conflicts)
        stats["referenceOnlyMaps"] += int(not eligible)
    check(stats["screened"] == len(records))
    observed = Counter()
    budget = Budget(6, lambda: False)
    budget.cap.update(cpuSeconds=120, elapsedSeconds=300, storageBytes=96 * 2**20, downloadBytes=0)
    token = active_budget.set(budget)
    try:
        for sid in ids[:5]:
            freeze(idx, sid, valid[sid], blocks[sid], pins, observed, checks)
            budget.check()
    finally:
        active_budget.reset(token)
    require_starter()
    # Cross-check the shipped projector, inverse, catalog geometry and
    # registration veto in memory. No historical point is written to disk.
    program = """
const fs=require("node:fs"),crypto=require("node:crypto");
const {maps,groups,checks}=JSON.parse(fs.readFileSync(0,"utf8"));
const esbuild=require("./frontend/node_modules/esbuild");
const bundle=esbuild.buildSync({stdin:{resolveDir:process.cwd(),contents:
  'export * from "./frontend/src/heat-plane.ts";export {atlasInverse} from "./frontend/src/echocore/spatial/projection.ts"'},
  platform:"node",format:"cjs",bundle:true,write:false,logLevel:"silent"});
const m={exports:{}};
new Function("module","require",bundle.outputFiles[0].text)(m,require);
const api=m.exports,duplicates={};
for(const p of require("./frontend/src/overlay-catalog.json").maps){
  const a=maps[p.name];
  const xy=a.callouts.map(c=>[c.location.x,c.location.y]).sort(([x,y],[u,v])=>x-u||y-v);
  const s=JSON.stringify([a.uuid,a.mapUrl,a.xMultiplier,a.yMultiplier,a.xScalarToAdd,a.yScalarToAdd,xy]);
  if(crypto.createHash("sha256").update(s).digest("hex")!==p.geometry)process.exit(1);
  const repeated=xy.length-new Set(xy.map(q=>JSON.stringify(q))).size;
  if(repeated)duplicates[p.name]=repeated;
  if(api.geometry(a)!==(repeated?undefined:s))process.exit(5);
  for(const patch of groups[p.name]){
    const input=api.deviceMap({name:p.name,patch,quality:{patchVerified:true}});
    if(api.positionSurvey(input)||api.referenceFor(input,{version:process.argv[1],maps:[a]}).basis)process.exit(2);
  }
}
for(const [name,x,y,u,v] of checks){
  const a=maps[name],point=api.project(a,x,y);
  if(!point||point[0]!==u||point[1]!==v)process.exit(3);
  const [r,t]=api.atlasInverse(a,point);
  if(!(Math.hypot(r-x,t-y)*Math.max(a.xMultiplier,-a.yMultiplier)<=1e-6))process.exit(4);
}
process.stdout.write(JSON.stringify(duplicates));
"""
    result = subprocess.run(
        ["node", "-e", program, build],
        input=orjson.dumps(
            {"maps": maps, "groups": {n: sorted(p) for n, p in groups.items()}, "checks": checks}
        ),
        check=True,
        stdout=subprocess.PIPE,
    )
    require_starter()
    print(
        json.dumps(
            {
                "build": build,
                "maps": len(pins),
                "duplicateCatalogPairs": json.loads(result.stdout),
                "projectionChecks": len(checks),
                "registrationVetoes": stats["pairs"],
                "support": {k: counts[k] for k in ("games", "completeRounds", "positions", "z")},
                "supplementalPartitions": len(tasks),
                "screen": stats,
                "roundTrips": diagnostics,
                "freezeFive": observed,
            },
            sort_keys=True,
        )
    )


if __name__ == "__main__":
    audit(Path(sys.argv[1]).resolve(strict=True))
