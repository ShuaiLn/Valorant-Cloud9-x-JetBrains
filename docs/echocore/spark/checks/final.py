"""Cross-check G14 private measurements. Emit counts only, never case inputs."""

import json
import math
import statistics
import sys
from collections import Counter
from pathlib import Path

ENGINES = ("chromium", "firefox", "webkit")
SIZES = (1, 3, 5, 10, 11, 25, 50)


def read(path):
    return json.loads(path.read_bytes())


def distribution(samples):
    values = sorted(samples)
    return {
        "n": len(values),
        "median": round(values[(len(values) - 1) // 2], 3),
        "p95": round(values[math.ceil(len(values) * 0.95) - 1], 3),
        "max": round(values[-1], 3),
    }


def capacity(root):
    result = {}
    for path in sorted(root.glob("cap-chromium-*.json")):
        data = read(path)
        name = data["workload"]
        if name.endswith("-ot"):
            continue
        modes = ["cold", "reverse", "shuffle", "split"] if name == "final" else ["cold", "split"]
        rows = [entry["result"] for entry in data["runs"]]
        assert [(r["n"], r["mode"]) for r in rows] == [(n, m) for n in SIZES for m in modes]
        if name == "utility":
            a, b = data["recovery"]
            assert a["snapshot"] == b["snapshot"]
            assert a["attempts"] == b["attempts"] == 1 and a["held"] == b["held"] == 4096
        report = result[name] = []
        for n in SIZES:
            group = [r for r in rows if r["n"] == n]
            assert len({r["idsHash"] for r in group}) == 1
            for r in group:
                s = r["settled"]
                assert sum(s["owners"].values()) == s["total"] == 8388608 - s["headroom"]
                assert s["total"] <= s["peak"] <= 7340032 and s["scratch"] == 0
                assert r["evictions"] == max(n - 10, 0)
                assert max(r["maxRequest"], r["maxResponse"]) <= 524288
                if name == "final":
                    assert sorted(r["order"]) == list(range(n))
                    assert len(r["boundaries"]) == math.ceil(n / r["batch"])
                    assert r["ranked"] == 240 * n + 1
                    assert (r["evidence"]["support"], r["evidence"]["contrary"]) == (8 * n, 12 * n)
                    assert len(r["integrated"]) == (4 if n == 1 else 12)
                    if n == 11 and r["mode"] == "split":
                        assert len(r["cycles"]) == 20
                if name == "utility":
                    assert [
                        (v["window"], v["roots"], v["count"] - v["unknown"]) for v in r["traces"]
                    ] == [
                        (t, w * n, eligible * n)
                        for t, w, eligible in [
                            (3, 3, 9),
                            (5, 5, 8),
                            (10, 7, 8),
                            (3, 4, 10),
                            (5, 6, 9),
                            (10, 8, 9),
                        ]
                    ]
                if name in ("advanced", "match") and r["mode"] == "split":
                    assert len(r["cycles"]) == 21
                    if name == "advanced":
                        assert len({v["digest"] for v in r["advancedCycles"]}) == 1
                    else:
                        assert r["verified"]["sides"] == [["Attack", 8 * n, 20 * n]]
            first, last = group[0], group[-1]
            baseline = (
                last["snapshots"][0]
                if name == "final"
                else last.get("pre") or last["cycles"][0]["before"]
            )["total"]
            report.append(
                {
                    "series": n,
                    "evicted": last["evictions"],
                    "baseline": baseline,
                    "delta": last["settled"]["total"] - baseline,
                    "settled": last["settled"]["total"],
                    "headroom": last["settled"]["headroom"],
                    "peak": max(r["settled"]["peak"] for r in group),
                    "scratchPeak": max(r["settled"]["peakScratch"] for r in group),
                    "request": max(r["maxRequest"] for r in group),
                    "reply": max(r["maxResponse"] for r in group),
                    "coldMs": first["ms"],
                    "splitMs": last["ms"],
                    "workerHeap": distribution([r["workerHeap"] for r in group])
                    if first["workerHeap"]
                    else None,
                }
            )
    assert set(result) == {"final", "match", "advanced", "utility"}
    return result


def spatial(root, engine):
    by_mode = {}
    walls = Counter()
    for path in root.glob(engine + "-*-*-*.json"):
        data = read(path)
        if "walls" not in data:
            continue
        assert not data["errors"]
        for row in data.get("inventory", []):
            mode, confidence, marks = (
                ("Utility", row[2], row[3])
                if len(row) == 4
                else (row[4]["mode"], row[4]["projection"], row[4]["marks"])
            )
            key = tuple(row[:2])
            table = by_mode.setdefault(mode, {})
            assert marks > 0 and table.setdefault(key, confidence) == confidence
        for row in data["walls"]:
            mode = row.get("mode", "Utility")
            key = (mode, row["i"], row["masked"], data["width"])
            source, beyond = (
                (row["source"][3], row["beyond"][3])
                if mode == "Utility"
                else (row["source"], row["bad"])
            )
            assert source > 0 and (beyond == 0 if row["masked"] else beyond > 0)
            walls[key] += 1
    assert set(by_mode) == {"Routes", "Formation", "Standard", "Death", "Utility"}
    expected = {
        (m, i, b, w)
        for m in ("Standard", "Death", "Utility")
        for i in range(6)
        for b in (True, False)
        for w in (360, 1440)
    }
    assert set(walls) == expected
    assert len(by_mode["Utility"]) == 210 and all(t == by_mode["Utility"] for t in by_mode.values())
    return {
        "projectionByConsumer": {m: dict(Counter(t.values())) for m, t in by_mode.items()},
        "distinctWallCases": len(expected),
    }


def recovery(root, engine):
    cycles = read(next(root.glob("cycles-" + engine + "-*.json")))["runs"]
    assert len(cycles) >= 21
    for row in cycles:
        metrics = row["metrics"]
        assert row["settled"] == metrics["live"] == metrics["abort"] == metrics["listeners"] == 0
        assert metrics["retired"] == row["peakPending"] == 2
    for mode in ("expire", "revoke", "policy", "consent"):
        result = read(root / f"cut-{engine}-{mode}.json")
        assert result["purge"] == "PASS" and result["restored"]["records"] == 0
    calls = {}
    for mode in ("eviction", "warm", "denied", "multi", "manyWarm"):
        files = sorted(root.glob(f"grid-dist-{mode}-{engine}-*.json"))
        sample = read(files[-1])["samples"][0]
        assert sample["stage"] == "ok" and not sample["trace"].get("legacy")
        assert sample["stall"] == ("14%" if mode in ("multi", "manyWarm") else "25%")
        assert sample["trace"]["dialogs"] <= 1
        calls[mode] = len(sample["trace"]["commands"])
    return {
        "cycles": len(cycles),
        "peakListeners": max(r["metrics"]["peakListeners"] for r in cycles),
        "references": max(r["referenceBytes"] for r in cycles),
        "commands": calls,
    }


def historical(root):
    """Count repeated oracle observations separately from unique UI casts."""
    result = []
    for path in sorted(root.glob("ui-edge-*.json")):
        for run in read(path):
            if run["step"] != "ok":
                continue
            trace = run["cycles"][0].get("trace", {})
            if "original" not in trace:
                continue
            assert not run["errors"] and not run["violations"]
            raw = [row for row in run["oracle"] if "casts" in row]
            audit = [row for row in run["oracle"] if "checked" in row]
            assert raw and len(audit) == 1 and audit[0]["checked"] == 6
            assert all(row["differences"] == 0 for row in run["oracle"])
            totals = [[0, 0, 0] for _ in range(6)]
            for row in raw:
                for values, counts in zip(totals, row["counts"], strict=True):
                    assert sum(counts) == row["casts"] and min(counts) >= 0
                    for i, count in enumerate(counts):
                        values[i] += count
            assert trace["graphs"][-1][0] == trace["graphCount"]
            assert trace["located"] == run["cycles"][0]["totals"][0]
            result.append(
                {
                    "series": run["n"],
                    "warm": run["warm"],
                    "oracleObservations": sum(row["casts"] for row in raw),
                    "successFailureUnknown": totals,
                    "checkedPages": audit[0]["checkedPages"],
                    "locations": trace["located"],
                    "original": trace["original"],
                    "normalized": trace["graphCount"],
                    "windowsAndReset": trace["graphs"],
                    "projection": trace["spatial"],
                }
            )
    assert sorted((r["series"], r["warm"]) for r in result) == [
        (1, False),
        (1, True),
        (3, False),
        (5, False),
    ]
    return result


def journeys(root):
    """Compare the same inputs across engines. Keep alternate samples separate."""
    results = {}
    for engine in (*ENGINES, "edge"):
        pace = read(max(root.glob(f"Pace-{engine}-1440-*.json")))
        assert pace["status"] == "PASS" and not pace["errors"]
        trace = pace["trace"]
        for name, count, limit in (("frames", 120, 20), ("respond", 21, 100), ("seek", 21, 200)):
            values = sorted(trace[name])
            assert len(values) == count and values[math.ceil(count * 0.95) - 1] <= limit
        assert 1000 / statistics.median(trace["frames"]) >= 58
        if engine == "edge":
            continue
        access = read(max(root.glob(f"access-{engine}-*.json")))
        assert access["pass"] and not access["errors"] and not access["unexpected"]
        assert {row["mode"] for row in access["rows"]} == {"light", "dark", "system"}
        assert max(row["zoom"] for row in access["rows"]) == 2
        assert all(
            row["ratios"]["text"] >= 4.5 and row["ratios"]["focus"] >= 3 for row in access["rows"]
        )
        for width in (1440, 360):
            assert read(max(root.glob(f"constraint-{engine}-{width}-*.json")))["ok"]
            result = read(max(root.glob(f"Final-{engine}-{width}-*.json")))
            assert result["status"] == "PASS" and not result["errors"]
            assert [c["tag"] for c in result["captures"]] == ["integrated-utility", "integrated-reflow"]
            assert all(c["overflow"] <= 0 for c in result["captures"])
            data = result["trace"]
            assert results.setdefault(width, data) == data
            assert data["events"] == data["returned"] and data["original"] >= data["graphs"]
            assert len(data["windows"]) == 3
            assert all(0 <= p["successes"] <= p["eligible"] for p in data["windows"])
    return results


def check(root):
    assert root.drive.upper() == "D:" and not root.is_relative_to(Path.cwd())
    result = {"controlled": capacity(root), "historical": historical(root), "journeys": journeys(root)}
    for engine in ENGINES:
        result[engine] = {"density": spatial(root, engine), "recovery": recovery(root, engine)}
    series = read(max(root.glob("grid-dist-cycles-chromium-*.json")))["samples"][0]
    assert series["stage"] == "ok" and len(series["retries"]) == len(series["refreshes"]) == 21
    assert all(not r["events"] for r in series["refreshes"])
    return result


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Assertions must be enabled")
    print(json.dumps(check(Path(sys.argv[1]).resolve(strict=True)), indent=2))
