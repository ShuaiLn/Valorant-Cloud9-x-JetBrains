"""Offline EC-01 acceptance and source-only recovery. Never updates status or Git."""

import argparse
import hashlib
import json
import re
import subprocess
from pathlib import Path
from urllib.parse import unquote
from zipfile import ZIP_DEFLATED, ZipFile

from scripts.package import sources
from scripts.revision import inventory
from scripts.validate import LEAK, read, validate

DOCS = Path("docs/echocore/3.2")
PARENT = Path("D:/ValorantIntelligenceData/checkpoints/EchoCore-EC00-20261220-1246")
ADDITIONS = (
    {
        "logo.png",
        "frontend/brand.ts",
        "frontend/review.config.ts",
        "frontend/src/echocore/foundation.test.ts",
        "scripts/echocore_checkpoint.py",
        "scripts/echocore_pins.py",
        "tests/test_echocore_design.py",
    }
    | {
        "frontend/src/echocore/design-system/" + n
        for n in ("appearance.tsx", "content.ts", "controls.tsx", "motion.ts", "tokens.css")
    }
    | {
        "frontend/review/" + n
        for n in (
            "index.html",
            "index.tsx",
            "book.ts",
            "memory.ts",
            "plane.tsx",
            "sheets.tsx",
            "review.css",
            "tsconfig.json",
            "appearance.mjs",
            "browser.mjs",
            "matrix.mjs",
        )
    }
    | {
        (DOCS / n).as_posix()
        for n in ("EC-01.md", "HANDOFF-EC-01-001.md", "changes-001.json", "verification-001.json")
    }
)


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def members():
    sidecar = PARENT / "handoff003.sha256"
    parent = {n: h for h, n in (line.split("  ", 1) for line in sidecar.read_text("utf8").splitlines())}
    assert len(parent) == 591 and not ADDITIONS.intersection(parent)
    inputs = sorted(set(parent) | ADDITIONS)
    assert len({name.casefold() for name in inputs}) == len(inputs)
    visible = subprocess.check_output(
        ["git", "ls-files", "-z", "--cached", "--others", "--exclude-standard"]
    )
    assert set(visible.decode().rstrip("\0").split("\0")) == set(inputs)
    changes = json.loads((DOCS / "changes-001.json").read_bytes())
    assert all(parent[n] == pair["prior"] for n, pair in changes.items())
    review = "docs/echocore/3.2/Progress.md"
    hashes = {}
    for name in inputs:
        p = Path(name)
        assert not p.is_symlink() and p.resolve() == Path.cwd().resolve() / name
        assert p.as_posix() == name and not p.drive and ".." not in p.parts
        hashes[name] = digest(p)
        if name in parent and name != review:
            assert hashes[name] == changes.get(name, {}).get("current", parent[name]), name
        if name != "logo.png" and (name in ADDITIONS or name in changes or name == review):
            assert not re.search(LEAK, p.read_text("utf8")), name
    for page in [DOCS / "EC-01.md", DOCS / "HANDOFF-EC-01-001.md", DOCS / "Progress.md"]:
        for target in re.findall(r"\]\(([^)]+)\)", page.read_text("utf8")):
            dest = (page.parent / unquote(target.split("#")[0])).resolve()
            assert dest.is_relative_to(Path.cwd()) and dest.is_file()
    return hashes


def audit():
    docs = read()
    assert "72/78" in validate(docs, "5.0")
    graph, states = inventory(docs)
    assert len(graph) == 78 and sum(map(len, graph.values())) == 278
    assert sum(state == "COMPLETED" for state, _ in states.values()) == 72
    specs = Path("EchoCore-Engineering-Specs")
    manifest = (specs / "SHA256SUMS.txt").read_text("utf8").splitlines()
    assert len(manifest) == 30 and all(digest(specs / row[66:]) == row[:64] for row in manifest)
    packages = json.loads((specs / "Delivery-Graph.json").read_bytes())["packages"]
    seen = set()
    for package in packages:
        assert package["id"] not in seen and set(package["hard"]) <= seen
        seen.add(package["id"])
    assert len(seen) == 13 and packages[1]["hard"] == ["EC-00"]
    assert len(sources()) == 112
    record = json.loads((DOCS / "verification-001.json").read_bytes())
    assert set(record["filesAdded"]) == ADDITIONS - {(DOCS / "verification-001.json").as_posix()}
    assert all(digest(Path(n)) == h for n, h in record["filesAdded"].items())
    assert record["deploymentSha256"] == hashlib.sha256(
        b"".join(
            f.as_posix().encode() + b"\x00" + hashlib.sha256(f.read_bytes()).digest()
            for f in sorted(sources())
        )
    ).hexdigest()
    handoff = (DOCS / "HANDOFF-EC-01-001.md").read_text("utf8")
    for key in ("HANDOFF-EC-01-001", "ADR-EC-01", "VERIFY-EC-01", "E2E-EC-01-R", "BM-EC-01-001"):
        assert key in handoff
    assert record["handoff"] == "HANDOFF-EC-01-001"
    assert record["status"] in ("IN_REVIEW", "COMPLETED")
    if record["status"] == "COMPLETED":
        assert not record["blockers"] and "EC-01 COMPLETED" in (DOCS / "Progress.md").read_text("utf8")
        assert all(v == "PASS" for v in record["required"].values())
        assert len(record["viewport"]) == 8
    return members()


def recover(directory, hashes):
    directory = directory.resolve()
    assert directory.parent == PARENT.parent and directory.name.startswith("EchoCore-EC01-")
    archive = directory / "handoff001.zip"
    target = directory / "restore-001"
    assert not target.exists()
    with (directory / "handoff001.sha256").open("x", encoding="utf8") as f:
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
    assert sorted(f.relative_to(target).as_posix() for f in target.rglob("*") if f.is_file()) == list(
        hashes
    )
    for name, expected in hashes.items():
        assert (
            digest(target / name) == expected and (target / name).read_bytes() == Path(name).read_bytes()
        )
    print("Verified restore", len(hashes), sha)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--create", type=Path)
    args = parser.parse_args()
    validated = audit()
    print("Source members", len(validated))
    if args.create:
        recover(args.create, validated)
