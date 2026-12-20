"""Evaluate development-selected map recalibration on separately verified boundary matches only."""

from collections import defaultdict

from analytics.cohort import GRID_REVISION, ROOT, Index, Offline, authorize, load, ms, save
from analytics.coverage_study import RECORD, RESERVE
from analytics.prefixes import INPUT, history
from analytics.store import lock
from backend.fusion import digest
from benchmarks.expanded import REG, binary, loss, matrix, project

KEY = "phase7-map-3"


def compare(rows, idx, p, y):
    slices = defaultdict(list)
    for j, r in enumerate(rows):
        g = next(g for g in idx.games[r[0]] if g["game_id"] == r[3])
        side = g["team1_side" if r[6] == g["team1_id"] else "team2_side"]
        for label in [
            side,
            "new team" if r[8] else "known teams",
            "first" if r[9][-1] == 0 else "later",
        ]:
            slices[label].append(j)
    return dict(full=binary(y, p), groups={key: binary(y[ids], p[ids]) for key, ids in slices.items()})


def calibration(parent, rows, idx):
    x, y = matrix(rows)
    candidates = []
    for t in (1, 1.1, 1.25, 1.5, 2, 0.95, 0.9):
        candidate = dict(parent, temperature=parent["temperature"] * t)
        p = project(candidate, x)
        m = compare(rows, idx, p, y)
        penalty = max(v["ece"] for v in m["groups"].values() if v["n"] >= 25)
        candidates.append((loss(y, p) + 0.25 * penalty + 0.1 * m["full"]["ece"], candidate, m))
    best = min(candidates, key=lambda x: x[0])
    return dict(selected=best[1], dev=best[2], baseDev=candidates[0][2])


def run():
    authorize()
    if (ROOT / (KEY + ".pack")).exists():
        return load(KEY)
    d = load(INPUT)
    idx = Index(store=Offline(), rev=GRID_REVISION)
    model = load(REG + "-frozen")
    assert model["signature"]["inputs"] == digest(d)
    parent = model["models"]["map"]["model"]
    dev = set(d["split"][1])
    reserve = load(RESERVE)
    assert reserve["prior"] == digest(d)
    # These are audit-only. No reserve row updates a model or a sealed study fold.
    boundary = load(RECORD)["spans"][1][1]
    extra = [
        s
        for s, item in reserve["verified"].items()
        if not item["overlap"]
        and ms(idx.games[s][0]["started_at"]) > boundary
        and idx.version(s) == item["source"]
    ]
    assert not set(extra) & set(sum(d["split"], []))
    development = [r for r in d["rows"] if r[1] == "map" and r[0] in dev]
    key = KEY + "-frozen"
    if (ROOT / (key + ".pack")).exists():
        params = load(key)
    else:
        params = dict(calibration(parent, development, idx), input=digest(d), extra=extra)
        save(key, params)
    assert params["extra"] == extra and params["input"] == digest(d)
    rows = [r for r in history(idx, [d["split"][0], [], extra]) if r[0] in extra and r[1] == "map"]
    x, y = matrix(rows)
    res = dict(
        series=len(extra),
        n=len(rows),
        original=compare(rows, idx, project(parent, x), y),
        candidate=compare(rows, idx, project(params["selected"], x), y),
        admitted=False,
        release=False,
    )
    save(KEY, res)
    return res


if __name__ == "__main__":
    with lock(ROOT / (KEY + "-job")):
        result = run()
        f = load(KEY + "-frozen")
        print("External to saved folds", result["series"], result["n"])
        for part in [f["baseDev"], f["dev"], result["original"], result["candidate"]]:
            print(
                {k: round(part["full"][k], 4) for k in ("logLoss", "ece", "brier")},
                {k: round(m["ece"], 4) for k, m in part["groups"].items()},
            )
