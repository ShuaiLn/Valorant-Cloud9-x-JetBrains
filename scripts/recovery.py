"""Offline verification and exclusive creation of source-only recovery points."""

import argparse
import json
import re
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

from scripts.revision import BASE, LIVE, PHASE4_ZIP, digest, sha
from scripts.validate import SECTIONS, read, require, validate, validate_legacy

ROOT = Path("D:/ValorantIntelligenceData")
FOLDER = ROOT / "checkpoints"
ORIGINAL = FOLDER / "HANDOFF-3E-001.zip"


def verify_zip(path, expected=None):
    actual = sha(path)
    require(actual == Path(str(path) + ".sha256").read_text().split()[0], "Sidecar mismatch")
    require(not expected or actual == expected, "Wrong archive")
    with ZipFile(path) as z:
        names = z.namelist()
        require(z.testzip() is None and len(set(names)) == len(names), "Damaged archive")
        for name in names:
            require(
                not Path(name).drive and not Path(name).root and ".." not in Path(name).parts,
                "Unsafe member",
            )
        return {name: z.read(name) for name in names}


def compare(tree, files):
    for name, data in files.items():
        path = tree / name
        require(
            not path.is_symlink() and path.resolve().is_relative_to(tree.resolve()), "Invalid member"
        )
        require(path.read_bytes() == data, "Changed file " + name)


def baseline(restored=None):
    pins = json.loads(BASE.read_bytes())
    files = verify_zip(ORIGINAL, pins["baseline"])
    require(len(files) == 210, "Wrong inventory")
    docs = {k: files[k + ".md"].decode().replace("\r\n", "\n") for k in SECTIONS}
    header = validate_legacy(docs)
    require("HANDOFF-3E-001" in header, "Wrong era")
    if restored:
        compare(restored, files)
    evidence = json.loads(files["docs/phase-3.json"])
    for folder, key, n in ((FOLDER, "previous_sha256", 5), (ROOT / "benchmarks", "evidence_sha256", 3)):
        require(len(evidence[key]) == n, "Missing evidence")
        for name, h in evidence[key].items():
            require(Path(name).name == name and sha(folder / name) == h, "Capture drift")
            if folder == FOLDER:
                verify_zip(folder / name, h)
    inputs = {k: digest(files[k]) for k in pins["preview"]}
    require(
        len(inputs) == 46
        and digest(json.dumps(inputs, sort_keys=True).encode()) == evidence["inputs_sha256"],
        "Preview input drift",
    )
    return header


def checkpoint(create=False):
    baseline()
    pins = json.loads(BASE.read_bytes())
    verify_zip(FOLDER / "Revision-5-approved.zip", pins["review"])
    validate(read(), "5.0")
    ledger = json.loads(LIVE.read_bytes())
    package = list(ledger["packages"].values())[-1]
    verify_zip(FOLDER / "HANDOFF-4G-001.zip", PHASE4_ZIP)
    require("handoff" in package, "Active package has no reviewed handoff yet")
    key = package["handoff"]
    require(re.fullmatch(r"HANDOFF-5[A-I]-\d{3}", key), "Invalid name")
    target = FOLDER / (key + ".zip")
    checksum = Path(str(target) + ".sha256")
    names = set(verify_zip(ORIGINAL, pins["baseline"]))
    names.add(".gitattributes")
    for pattern in (
        "docs/revision-5-*",
        "docs/phase-4*",
        "docs/phase-4-snapshots/*",
        "docs/phase-5*",
        "docs/jetbrains-evidence/*.md",
        "docs/jetbrains-evidence/*.json",
        "scripts/*.py",
        "analytics/*.py",
        "backend/*.py",
        "tests/*.py",
        "benchmarks/*.py",
        "frontend/src/*.tsx",
        "frontend/src/*.ts",
        "frontend/src/*.css",
        "frontend/e2e/*.ts",
        "database/*.sql",
        "frontend/phase4*.mjs",
        "frontend/phase5*.mjs",
    ):
        names.update(p.as_posix() for p in Path(".").glob(pattern) if p.is_file())
    if create:
        from scripts.artifacts import private_values

        require(not target.exists() and not checksum.exists(), "Existing archive")
        secrets = private_values()
        entries = {}
        for name in sorted(names):
            path = Path(name)
            require(not path.is_symlink() and path.resolve().is_relative_to(Path.cwd()), "Invalid file")
            data = path.read_bytes()
            require(not any(s in data for s in secrets), "Private value in " + name)
            entries[name] = data
        with ZipFile(target, "x", ZIP_DEFLATED) as z:
            for name, data in entries.items():
                z.writestr(name, data)
        with checksum.open("x", encoding="ascii") as out:
            print(sha(target), target.name, file=out)
    files = verify_zip(target)
    require(set(files) == names, "Archive inventory drift")
    compare(Path.cwd(), files)
    return key, len(files), sha(target)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--create", action="store_true")
    print(*checkpoint(parser.parse_args().create))
