"""Audit the immutable Phase 2 supplement and each subsequent source checkpoint."""

import argparse
import hashlib
import json
from io import BytesIO
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

from scripts.artifacts import check, private_values
from scripts.package import sources
from scripts.provider_checkpoint import ARCHIVE, FOLDER
from scripts.validate import SECTIONS, read, validate
from scripts.verify_phase2 import sha, verify


def inspect(path, forbidden, expected=None):
    assert path.with_suffix(".zip.sha256").read_text().split()[0] == sha(path)
    with ZipFile(path) as bundle:
        names = set(bundle.namelist())
        assert bundle.testzip() is None and len(names) == len(bundle.namelist())
        assert path.stem in validate(
            {k: bundle.read(k + ".md").decode().replace("\r\n", "\n") for k in SECTIONS}
        )
        if expected:
            assert names == expected
        for name in names:
            data = bundle.read(name)
            assert not any(v in data for v in forbidden)
            if expected or name.startswith("docs/") and not name.startswith("docs/phase-3"):
                assert data == Path(name).read_bytes(), name
    print(path.stem, len(names), sha(path))
    return names


def audit(create=False):
    verify()
    forbidden = private_values()
    header = validate(read())
    if "HANDOFF-3E-001" in header:
        evidence = json.loads(Path("docs/phase-3.json").read_bytes())
        assert len(evidence["evidence_sha256"]) == 3 and len(evidence["previous_sha256"]) == 5
        for root, group in (
            (FOLDER.parent / "benchmarks", "evidence_sha256"),
            (FOLDER, "previous_sha256"),
        ):
            for name, digest in evidence[group].items():
                assert Path(name).name == name and sha(root / name) == digest
        payload = json.dumps({p.as_posix(): sha(p) for p in sources()}, sort_keys=True)
        assert hashlib.sha256(payload.encode()).hexdigest() == evidence["inputs_sha256"]
        print("Verified three Preview captures, five prior checkpoints and final Preview source inputs")
    names = inspect(ARCHIVE, forbidden)
    with BytesIO() as buf:
        with ZipFile(buf, "w", ZIP_DEFLATED) as bundle:
            for f in sources():
                bundle.write(f, f.as_posix())
        check(buf)
    for stage in "ABCDE":
        path = FOLDER / f"HANDOFF-3{stage}-001.zip"
        if path.stem not in header:
            inspect(path, forbidden)
            continue
        for pattern in (
            "scripts/phase3*.py",
            "frontend/src/*.tsx",
            "frontend/src/*.test.ts",
            "frontend/e2e/*.ts",
            "frontend/phase3*.mjs",
            "docs/phase-3*.md",
            "docs/phase-3.json",
            "backend/scouting.py",
            "backend/dashboard.py",
            "backend/video.py",
            "analytics/scouting.py",
            "tests/test_phase3*.py",
            "benchmarks/phase3*.py",
            "database/01[6-9].*.sql",
        ):
            names.update(p.as_posix() for p in Path().glob(pattern))
        assert all(f.as_posix() in names for f in sources())
        if create:
            checksum = path.with_suffix(".zip.sha256")
            if path.exists() or checksum.exists():
                raise FileExistsError(path)
            with BytesIO() as buf:
                with ZipFile(buf, "w", ZIP_DEFLATED) as bundle:
                    for key in sorted(names):
                        p = Path(key)
                        assert not p.is_symlink() and p.resolve().is_relative_to(Path.cwd())
                        data = p.read_bytes()
                        assert not any(v in data for v in forbidden)
                        bundle.writestr(key, data)
                with path.open("xb") as out:
                    out.write(buf.getvalue())
            with checksum.open("x", encoding="ascii") as out:
                out.write(sha(path) + "  " + path.name + "\n")
        inspect(path, forbidden, names)
        return
    raise ValueError("No current Phase 3 checkpoint")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--create", action="store_true")
    audit(parser.parse_args().create)
