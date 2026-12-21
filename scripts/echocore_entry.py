"""Offline EC-02 source checks and exclusive recovery. Never edits Git or promotes status."""

import argparse
import hashlib
import json
import re
import subprocess
from pathlib import Path
from urllib.parse import unquote
from zipfile import ZIP_DEFLATED, ZipFile

from scripts.echocore_checkpoint import DOCS, digest
from scripts.package import DESIGN, sources
from scripts.revision import inventory
from scripts.validate import LEAK, read, validate

ROOT = Path("D:/ValorantIntelligenceData/checkpoints")
PRIOR = ROOT / "EchoCore-EC01-20261220-1301"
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
HANDOFF = "HANDOFF-EC-02-001"
RECORD = DOCS / "verification-002.json"
NEW = {
    "tests/test_echocore_entry.py",
    "frontend/e2e/entry.spec.ts",
    "frontend/src/echocore/entry.test.ts",
    "scripts/echocore_entry.py",
    (DOCS / "changes-002.json").as_posix(),
    (DOCS / (HANDOFF + ".md")).as_posix(),
    RECORD.as_posix(),
} | {p.as_posix() for p in DESIGN if "design-system" not in p.parts}


def deployment():
    inputs = sorted(sources())
    assert len(inputs) == 125
    return hashlib.sha256(
        b"".join(
            p.as_posix().encode() + b"\x00" + hashlib.sha256(p.read_bytes()).digest() for p in inputs
        )
    ).hexdigest()


def outputs():
    dist = Path("frontend/dist")
    built = {p.relative_to(dist).as_posix(): digest(p) for p in sorted(dist.rglob("*")) if p.is_file()}
    assert "index.html" in built
    for name in built:
        assert name.endswith((".css", ".js", ".html", ".png"))
        if not name.endswith(".png"):
            text = (dist / name).read_text("utf8")
            assert not re.search(LEAK, text) and not any(
                k in text
                for k in (
                    "ACCESS_CODE_PEPPER",
                    "ADMIN_ACCESS_HASH",
                    "SESSION_SECRET",
                    "DATABASE_URL",
                    "sourceMappingURL=",
                    "Create scenario",
                    "Save as new version",
                    "Visitor ·",
                    "Authorized judge ·",
                )
            ), name
    return built


def manifest():
    assert digest(PRIOR / "handoff001.zip") == (PRIOR / "handoff001.zip.sha256").read_text().split()[0]
    parent = {
        n: h
        for h, n in (
            row.split("  ", 1) for row in (PRIOR / "handoff001.sha256").read_text("utf8").splitlines()
        )
    }
    assert len(parent) == 618 and not NEW.intersection(parent)
    allow = set(parent) | NEW
    visible = subprocess.check_output(
        ["git", "ls-files", "-z", "--cached", "--others", "--exclude-standard"]
    )
    assert allow == set(visible.decode().rstrip("\0").split("\0"))
    assert len(allow) == len({n.casefold() for n in allow})
    changes = json.loads((DOCS / "changes-002.json").read_bytes())
    assert all(parent[n] == change["prior"] for n, change in changes.items())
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
    assert len(seen) == 13 and packages[2]["id"] == "EC-02" and packages[2]["hard"] == ["EC-01"]
    assert json.loads((DOCS / "verification-001.json").read_bytes())["status"] == "COMPLETED"
    hashes = manifest()
    record = json.loads(RECORD.read_bytes())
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
    for key in [
        HANDOFF,
        "ADR-EC-02",
        "BM-EC-02-001",
        "VERIFY-EC-02",
        "E2E-EC-02-R",
        *record["requirements"],
    ]:
        assert key in handoff.read_text("utf8"), key
    if record["status"] == "COMPLETED":
        assert not record["blockers"] and "EC-02 COMPLETED" in progress.read_text("utf8")
        assert [(v["width"], v["height"]) for v in record["viewports"]] == VIEWPORTS
        assert all(v["outcome"] == "PASS" for v in record["viewports"])
        assert all(record["checks"][k] == "PASS" for k in ("unit", "integration", "e2e", "realData"))
        assert record["directory"]["count"] > 0 and record["directory"]["withdrawn"]
    return hashes


def recover(folder, hashes):
    folder = folder.resolve()
    assert folder.parent == ROOT and folder.name.startswith("EchoCore-EC02-")
    target = folder / "restore-001"
    archive = folder / "handoff001.zip"
    assert not target.exists()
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
    assert digest(archive) == sha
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
        recover(args.create, files)
