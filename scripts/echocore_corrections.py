"""Check the 3.3 boundary and optionally save a new private source checkpoint."""

import argparse
import hashlib
import json
import subprocess
from datetime import datetime
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

SPEC = Path("EchoCore-Engineering-Specs")
IMAGE = Path("D:/ValorantIntelligenceData/checkpoints/EchoCore-EC07-20261220-2107/handoff001.zip")
PIN = "d5de03736c270d4350012a4d32505120e643a07296f8cef527001982b4dd56ef"
MANAGEMENT = {"AGENTS.md", "MASTER_PLAN.md", "PROGRESS.md", "DECISIONS.md", "KNOWN_ISSUES.md", "BENCHMARKS.md"}
ORDER = (0, 1, 2, 4, 3, 6, 7, 5, 8, 9, 10, 11, 12)
HARD = [(), (0,), (1,), (2,), (2, 4), (3, 4), (6,), (3, 4, 7), (5, 6),
        (6, 4, 8), (8, 9, 7), (2, 4, 10), (10, 11)]
EDGES = [(), (0,), (0,), (0,), (1, 3), (1, 2, 3), (4, 5), (4, 5), (6, 7)]
ADDITIONS = {
    "docs/echocore/3.3/changes-c8-001.json",
    "frontend/src/echocore/replay/identity.ts",
    "frontend/src/echocore/spatial/Atlas.tsx",
    "frontend/src/echocore/replay/Board.tsx",
    "frontend/src/echocore/replay/Observations.tsx",
    "frontend/src/echocore/replay/Deaths.tsx",
    "frontend/src/echocore/replay/Inspector.tsx",
    "docs/echocore/3.3/workspace.md",
    "frontend/src/echocore/workspace/Sources.tsx",
    "frontend/src/echocore/workspace/Briefing.tsx",
    "frontend/src/echocore/replay/Footage.tsx",
    "frontend/src/echocore/workspace/Form.tsx",
    "frontend/src/echocore/workspace/DeviceEvidence.tsx",
    "frontend/src/echocore/workspace/Telemetry.tsx",
    "frontend/src/echocore/workspace/Storage.tsx",
    "frontend/src/echocore/workspace/LocalHistory.tsx",
    "frontend/src/echocore/replay/Window.tsx",
    "frontend/src/echocore/spatial/Tracks.tsx",
    "frontend/src/echocore/workspace/Profiles.tsx",
    "frontend/src/echocore/workspace/Lifecycle.tsx",
    "frontend/src/echocore/workspace/Economy.tsx",
    "frontend/src/echocore/workspace/Buys.tsx",
    "frontend/src/echocore/workspace/Purchases.tsx",
    "frontend/src/echocore/workspace/Exercises.tsx",
    "frontend/src/echocore/workspace/Credits.tsx",
    "frontend/src/echocore/workspace/Notebook.tsx",
    "frontend/src/echocore/design-system/Chart.tsx",
    "frontend/src/echocore/replay/Round.tsx",
    "frontend/src/echocore/design-system/Picker.tsx",
    "frontend/src/echocore/replay/Swing.tsx",
    "frontend/src/echocore/services/updates.ts",
    "frontend/src/echocore/services/Notifications.tsx",
    "frontend/src/echocore/selection/state.ts",
    "frontend/src/echocore/selection/Coverage.tsx",
    "frontend/src/echocore/state/practice.tsx",
    "frontend/src/echocore/authentication/Grant.tsx",
    "frontend/src/echocore/design-system/Data.tsx",
    "frontend/src/echocore/administration/operations.ts",
    "frontend/src/echocore/authentication/errors.ts",
    "frontend/src/echocore/app/shell.css",
    "docs/echocore/3.3/scene.md",
    "frontend/src/echocore/replay/prepareAxis.ts",
    "frontend/src/echocore/design-system/layout.css",
    "frontend/src/echocore/services/device.ts",
    "frontend/e2e/foundations33.spec.ts",
    "database/018.up.sql",
    "database/018.down.sql",
    "database/019.up.sql",
    "database/019.down.sql",
    "scripts/catalog_migration.py",
    "scripts/catalog_reference.py",
    "docs/echocore/3.2/changes-gitignore-001.json",
    "docs/echocore/3.3/foundations.md",
    "scripts/echocore_corrections.py",
    "tests/test_corrections.py",
    "frontend/src/echocore/services/preparation.ts",
    "frontend/src/echocore/services/preparation.test.ts",
    "frontend/src/echocore/design-system/layers.ts",
    "backend/team_catalog.py",
    "tests/test_team_catalog.py",
    *(f"{SPEC.name}/{name}.md" for name in (
        "EchoCore-Implementation-Plan-Revision-3.3", "EchoCore-Revision-3.3-Change-Report",
        "EchoCore-Pre-EC-05-Correction-Plan")),
}


def require(condition, reason):
    if not condition:
        raise ValueError(reason)


def check(graph, resume=False):
    gate = graph["correctionGate"]
    ids = [f"EC-{i:02}" for i in ORDER]
    require(graph["revision"] == 3.3 and graph["phaseGate"] == gate["exit"] == "C8", "revision")
    require(gate["credit"] == 0 and gate["requires"] == ids[:7], "historical credit")
    require(gate["before"] == ids[7] and gate["after"] == ids[6], "boundary")
    for i, (row, deps) in enumerate(zip(graph["packages"], HARD, strict=True)):
        require(row["id"] == ids[i] and row["sequence"] == i and
                row["hard"] == [f"EC-{n:02}" for n in deps], "package dependencies")
    require(gate["ownerAuthorization"] == "AUTHORIZED", "owner authorization")
    accepted = set()
    for i, (row, deps) in enumerate(zip(gate["tasks"], EDGES, strict=True)):
        key = f"C{i}"
        require(row["id"] == key and row["test"] == f"E2E-{key}" and
                row["requires"] == [f"C{n}" for n in deps], "correction dependencies")
        status = row["status"]
        require(status in {"NOT_RUN", "IN_PROGRESS", "PASS", "FAIL", "BLOCKED"}, "status")
        if status != "NOT_RUN":
            require(accepted.issuperset(row["requires"]), "skipped gate")
        if status == "PASS":
            require(bool(row.get("evidence")), "missing evidence")
            accepted.add(key)
    require((gate["status"] == "PASS") == ("C8" in accepted), "false acceptance")
    if resume:
        require("C8" in accepted and gate.get("ownerResumption") == "AUTHORIZED", "EC-05 held")
    return accepted


def audit():
    require(hashlib.sha256(IMAGE.read_bytes()).hexdigest() == PIN, "predecessor")
    with ZipFile(IMAGE) as archive:
        allowed = set(archive.namelist())
        require(len(allowed) == len(archive.infolist()) == 697 and MANAGEMENT <= allowed
                and archive.testzip() is None, "archive")
        from scripts.echocore_pins import CORRECTION_PIN

        record = Path("docs/echocore/3.3/changes-c8-001.json").read_bytes()
        require(hashlib.sha256(record).hexdigest() == CORRECTION_PIN, "change record")
        retired = set()
        for name, row in json.loads(record).items():
            require(name in allowed | ADDITIONS, "unknown change")
            prior = hashlib.sha256(archive.read(name)).hexdigest() if name in allowed else None
            require(row["prior"] == prior, "predecessor drift " + name)
            if row["current"] is None:
                require(name in allowed and Path(name).parent == Path("frontend/src")
                        and Path(name).suffix in {".tsx", ".css"} and not Path(name).exists(),
                        "retirement mismatch")
                retired.add(name)
            else:
                require(row["current"] == hashlib.sha256(Path(name).read_bytes()).hexdigest(), name)
        allowed -= retired
    files = subprocess.check_output(["git", "ls-files", "-z", "--cached", "--others", "--exclude-standard"])
    names = files.decode().rstrip("\0").split("\0")
    names = [name for name in names if name not in retired]
    require(len(set(n.casefold() for n in names)) == len(names), "duplicate")
    require(allowed <= set(names) <= allowed | ADDITIONS, "source inventory")
    for name in names:
        path = Path(name)
        require(not path.is_absolute() and not path.drive and path.as_posix() == name
                and ".." not in path.parts and ":" not in name and path.is_file()
                and path.resolve() == Path.cwd().resolve() / name, "unsafe path")
    for line in (SPEC / "SHA256SUMS.txt").read_text("utf8").splitlines():
        digest, name = line.split("  ", 1)
        require(f"{SPEC.name}/{name}" in names and hashlib.sha256((SPEC / name).read_bytes()).hexdigest() == digest, name)
    graph = json.loads((SPEC / "Delivery-Graph.json").read_bytes())
    accepted = check(graph)
    ledger = (SPEC / "Progress.md").read_text("utf8")
    require(f"corrections {len(accepted)}/9" in ledger, "ledger count")
    for task in graph["correctionGate"]["tasks"]:
        expected = f'| {task["status"]} | {task["test"]} |'
        require(ledger.count(expected) == 1, "ledger status")
        if task["id"] in accepted:
            require(task["evidence"] in names and task["test"] in Path(task["evidence"]).read_text("utf8"),
                    "missing handoff " + task["id"])
    print(f"697 predecessor members, {len(names)} inputs, {len(accepted)}/9 corrections")
    return sorted(names)


def checkpoint(names):
    root = IMAGE.parent.parent / datetime.now().strftime("EchoCore-C8-%Y%m%d-%H%M%S")
    root.mkdir(exist_ok=False)
    target = root / "source.zip"
    with ZipFile(target, "x", ZIP_DEFLATED) as archive:
        for name in names:
            archive.write(name, name)
    digest = hashlib.sha256(target.read_bytes()).hexdigest()
    sidecar = root / "SHA256SUMS.txt"
    with sidecar.open("x", encoding="ascii") as out:
        out.write(f"{digest}  {target.name}\n")
    restored = root / "restored"
    restored.mkdir(exist_ok=False)
    with ZipFile(target) as archive:
        require(archive.namelist() == names and archive.testzip() is None, "checkpoint CRC or inventory")
        for name in names:
            member = restored / name
            require(member.resolve().is_relative_to(restored.resolve()), "unsafe restore")
            member.parent.mkdir(parents=True, exist_ok=True)
            with member.open("xb") as out:
                out.write(archive.read(name))
            require(member.read_bytes() == Path(name).read_bytes(), "restored bytes")
    require(sidecar.read_text().split() == [hashlib.sha256(target.read_bytes()).hexdigest(), target.name],
            "checkpoint digest")
    print(root.name, digest, "restored and verified")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--checkpoint", action="store_true")
    options = parser.parse_args()
    inventory = audit()
    if options.checkpoint:
        checkpoint(inventory)
