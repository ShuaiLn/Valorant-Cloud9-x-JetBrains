"""Offline EC-07 source checks and exclusive recovery. Never edits Git or promotes status."""

import argparse
import hashlib
import json
import re
import subprocess
from pathlib import Path
from urllib.parse import unquote
from zipfile import ZIP_DEFLATED, ZipFile

from scripts.echocore_checkpoint import DOCS, digest
from scripts.package import sources
from scripts.revision import inventory
from scripts.validate import LEAK, read, validate

ROOT = Path("D:/ValorantIntelligenceData/checkpoints")
PRIOR = ROOT / "EchoCore-EC06-20261220-1827"
VIEWPORTS = [
    (1920, 1080),
    (1440, 900),
    (1366, 768),
    (1280, 720),
    (820, 1180),
    (1180, 820),
    (390, 844),
    (844, 390),
]
HANDOFF = "HANDOFF-EC-07-001"
RECORD = DOCS / "verification-007.json"
NEW = {
    "frontend/e2e/spatial32.spec.ts",
    "frontend/src/echocore/spatial.test.ts",
    "scripts/echocore_spatial.py",
    "tests/test_echocore_spatial.py",
    *(
        "frontend/src/echocore/spatial/" + file
        for file in (
            "Field.tsx", "Movement.tsx", "Relief.tsx", "samples.ts",
            "analysis.ts", "projection.ts", "spatial.css",
        )
    ),
    (DOCS / "changes-007.json").as_posix(),
    (DOCS / (HANDOFF + ".md")).as_posix(),
    RECORD.as_posix(),
}


def deployment():
    inputs = sorted(sources())
    assert len(inputs) == 155
    return hashlib.sha256(
        b"".join(
            p.as_posix().encode() + b"\x00" + hashlib.sha256(p.read_bytes()).digest() for p in inputs
        )
    ).hexdigest()


def outputs():
    from scripts.echocore_entry import outputs as scan

    return scan()


def manifest():
    expected = "1e04db81d434dbfbed17efe3ddfa31a750d2bebdd0d6abb3ada3387f05463e10"
    assert digest(PRIOR / "handoff001.zip") == expected
    assert (PRIOR / "handoff001.zip.sha256").read_text().split()[0] == expected
    parent = {
        n: h
        for h, n in (
            row.split("  ", 1) for row in (PRIOR / "handoff001.sha256").read_text("utf8").splitlines()
        )
    }
    assert len(parent) == 683 and not NEW.intersection(parent)
    with ZipFile(PRIOR / "handoff001.zip") as source:
        assert source.namelist() == list(parent)
        assert all(hashlib.sha256(source.read(n)).hexdigest() == h for n, h in parent.items())
    allow = set(parent) | NEW
    visible = subprocess.check_output(
        ["git", "ls-files", "-z", "--cached", "--others", "--exclude-standard"]
    )
    assert allow == set(visible.decode().rstrip("\0").split("\0"))
    assert len(allow) == len({n.casefold() for n in allow})
    assert len(allow) == 697
    assert all(not (set(n.split("/")) & {"", ".", ".."}) for n in allow)
    changes = json.loads((DOCS / "changes-007.json").read_bytes())
    assert all(parent[n] == change["prior"] for n, change in changes.items())
    assert len(changes) == 18 and all(change["prior"] != change["current"] for change in changes.values())
    hashes = {}
    for name in sorted(allow):
        p = Path(name)
        assert not p.drive and ".." not in p.parts and name == p.as_posix() and not p.is_symlink()
        assert p.resolve() == Path.cwd().resolve() / name
        hashes[name] = digest(p)
        if name in parent and name not in (
            "scripts/echocore_pins.py",
            (DOCS / "Progress.md").as_posix(),
        ):
            assert hashes[name] == changes.get(name, {}).get("current", parent[name]), name
        if hashes[name] != parent.get(name):
            assert not re.search(LEAK, p.read_text("utf8")), name
    return hashes


def audit():
    docs = read()
    assert "72/78" in validate(docs, "5.0")
    graph, states = inventory(docs)
    assert len(graph) == 78 and sum(map(len, graph.values())) == 278
    assert sum(s == "COMPLETED" for s, _ in states.values()) == 72
    specs = Path("EchoCore-Engineering-Specs")
    sums = (specs / "SHA256SUMS.txt").read_text("utf8").splitlines()
    assert len(sums) == 30 and all(digest(specs / row[66:]) == row[:64] for row in sums)
    packages = json.loads((specs / "Delivery-Graph.json").read_bytes())["packages"]
    seen = set()
    for item in packages:
        assert item["id"] not in seen and set(item["hard"]) <= seen
        seen.add(item["id"])
    assert (
        len(seen) == 13
        and packages[6]["id"] == "EC-07"
        and set(packages[6]["hard"]) == {"EC-06"}
    )
    assert json.loads((DOCS / "verification-006.json").read_bytes())["status"] == "COMPLETED"
    assert json.loads((DOCS / "verification-004.json").read_bytes())["status"] == "COMPLETED"
    hashes = manifest()
    record = json.loads(RECORD.read_bytes())
    assert record["prior"] == "HANDOFF-EC-06-001"
    assert (
        record["branch"]
        == subprocess.check_output(["git", "branch", "--show-current"], text=True).strip()
        == "celeste-eureka"
    )
    assert record["priorTip"] == "4bd51beae4b36b1f97ed4ef8f20f6349519353de"
    subprocess.run(["git", "merge-base", "--is-ancestor", record["priorTip"], "HEAD"], check=True)
    assert record["handoff"] == HANDOFF and record["status"] in ("IN_REVIEW", "COMPLETED")
    assert record["deploymentSha256"] == deployment() and record["outputs"] == outputs()
    assert record["newInputs"] == {
        n: hashes[n] for n in NEW - {RECORD.as_posix()} | {"scripts/echocore_pins.py"}
    }
    handoff = DOCS / (HANDOFF + ".md")
    progress = DOCS / "Progress.md"
    for page in [handoff, progress]:
        for target in re.findall(r"\]\(([^)]+)\)", page.read_text("utf8")):
            dest = (page.parent / unquote(target.split("#")[0])).resolve()
            assert dest.is_relative_to(Path.cwd()) and dest.is_file()
    trace = (specs / "EchoCore-Requirements-Traceability.md").read_text("utf8")
    required = {"REQ-VISION-45-007"} | {
        line.split("|")[1].strip()
        for line in trace.splitlines()
        if "| EC-07 |" in line and line.startswith("| REQ-VISION-")
    }
    assert set(record["requirements"]) == required
    for key in [
        HANDOFF,
        "ADR-EC-07",
        "BM-EC-07-001",
        "VERIFY-EC-07",
        "E2E-EC-07-R",
        "E2E-EC-07",
        *record["requirements"],
    ]:
        assert key in handoff.read_text("utf8"), key
    assert record["release"] is False and record["stage"] == 3
    assert record["transitions"][:3] == ["PLANNED", "IN_PROGRESS", "IN_REVIEW"]
    assert record["transitions"][-1] == record["status"]
    assert record["count"] == (6 if record["status"] == "COMPLETED" else 5)
    if record["status"] == "COMPLETED":
        assert "EC-07 COMPLETED" in progress.read_text("utf8")
        assert record["stop"] in progress.read_text("utf8") and record["stop"] in handoff.read_text(
            "utf8"
        )
        assert not record["blockers"]
        assert all(record["checks"][k] == "PASS" for k in ("unit", "integration", "e2e", "realData"))
        assert all(record["tests"][k] > 0 for k in ("pytest", "vitest", "edge", "relay"))
        assert all(
            record["checks"][k] == "PASS" for k in ("build", "recoveryReview", "projection")
        )
        projection = record["projectionErrors"]
        assert set(projection) == {"actor", "event", "cell"}
        assert all(0 <= error <= 1 for error in projection.values())
        assert record["maxCssError"] == max(projection.values())
        eviction = record["eviction"]
        assert eviction["events"] == 2 and eviction["withdrawn"] and eviction["equal"]
        assert not eviction["violations"] and not eviction["exceptions"]
        spatial = record["spatial"]
        assert not spatial["violations"] and not spatial["exceptions"] and spatial["links"] > 0
        assert spatial["metrics"]["inputP95"] <= 100
        assert len(spatial["report"]) == 48
        for name in ("Heatmap", "Spatial"):
            for w, h in VIEWPORTS:
                runs = [r for r in spatial["report"] if (r["mode"],r["width"],r["height"]) == (name,w,h)]
                assert {r["theme"] for r in runs} == {"light", "dark", "system"}
                assert all(r["overflow"] <= 1 for r in runs)
        assert len(record["traces"]) == 5
        for trace in record["traces"]:
            assert trace["steps"] > 0
            assert trace["ms"] >= 60000 and trace["medianFps"] >= 58 and trace["p95"] <= 20
        device = record["device"]
        assert device["events"] == 3 and device["trade"] and not device["violations"]
        assert not device["exceptions"] and record["nestedReturn"]
        assert device["openWorkers"] == 1
        assert device["preCycles"]["Documents"] == device["postCycles"]["Documents"]
        assert all(device[k]["JSHeapUsedSize"] < 850 * 1024**2
                   for k in ("before", "preCycles", "postCycles", "after"))
        assert device["metrics"]["trials"] >= 100 and device["metrics"]["seekP95"] <= 200
        assert device["metrics"]["controls"] >= 100 and device["metrics"]["controlP95"] <= 100
        for w, h in VIEWPORTS:
            rows = [v for v in device["report"] if (v["width"], v["height"]) == (w, h)]
            assert {v["theme"] for v in rows} == {"light", "dark", "system"}
            assert all(v["keyboard"] for v in rows)
            assert w >= 1280 or any(v["touch"] for v in rows)
        assert record["transitions"] == ["PLANNED", "IN_PROGRESS", "IN_REVIEW", "COMPLETED"]
    return hashes


def recover(folder, hashes):
    folder = folder.resolve()
    assert folder.parent == ROOT and folder.name.startswith("EchoCore-EC07-")
    target = folder / "restore-001"
    archive = folder / "handoff001.zip"
    assert not target.exists() and folder.is_dir()
    with (folder / "handoff001.sha256").open("x", encoding="utf8") as f:
        f.writelines(f"{h}  {name}\n" for name, h in hashes.items())
    with ZipFile(archive, "x", compression=ZIP_DEFLATED) as z:
        for name in hashes:
            z.write(name, name)
    sha = digest(archive)
    with archive.with_suffix(".zip.sha256").open("x") as f:
        f.write(f"{sha}  {archive.name}\n")
    target.mkdir()
    with ZipFile(archive) as z:
        assert z.namelist() == list(hashes) and z.testzip() is None
        assert all((target / name).resolve().is_relative_to(target) for name in z.namelist())
        z.extractall(target)
    assert digest(archive) == sha == archive.with_suffix(".zip.sha256").read_text().split()[0]
    assert (folder / "handoff001.sha256").read_text("utf8").splitlines() == [
        f"{h}  {name}" for name, h in hashes.items()
    ]
    assert sorted(p.relative_to(target).as_posix() for p in target.rglob("*") if p.is_file()) == list(
        hashes
    )
    for name, h in hashes.items():
        assert digest(target / name) == h and (target / name).read_bytes() == Path(name).read_bytes()
    print("Verified restore", len(hashes), sha)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--create", type=Path)
    args = parser.parse_args()
    files = audit()
    print("Verified inventory", len(files))
    if args.create:
        assert json.loads(RECORD.read_bytes())["status"] == "COMPLETED"
        recover(args.create, files)
