"""Read-only integrity checks for source handoffs, planning texts and frozen evidence."""

import hashlib
import json
import re
import zipfile
from pathlib import Path

from benchmarks.account_capacity import calculate, load
from scripts.local import ROOT
from scripts.validate import SECTIONS, read, validate


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def verify():
    current = validate(read())
    plans = re.findall(r"^- (.*?\.txt) SHA-256 ([0-9a-f]{64})", read()["MASTER_PLAN"], re.MULTILINE)
    assert len(plans) == 3
    for name, expected in plans:
        assert sha(Path(name)) == expected
    captures = load("hosted")["evidence_sha256"].copy()
    worker = load("worker")
    captures[worker["record_name"]] = worker["record_sha256"]
    assert len(captures) == 6 and load("account-capacity") == calculate()
    captures.update(json.loads(Path("docs/phase-2.json").read_bytes())["evidence_sha256"])
    for name, expected in captures.items():
        assert sha(ROOT / "benchmarks" / name) == expected
    frozen = {}
    for phase in ("0E-003", "1F-001", *(f"2{stage}-001" for stage in "ABCDEF")):
        name = "HANDOFF-" + phase
        path = ROOT / "checkpoints" / (name + ".zip")
        assert sha(path) == Path(str(path) + ".sha256").read_text().split()[0]
        with zipfile.ZipFile(path) as archive:
            assert not archive.testzip()
            if phase == "1F-001":
                frozen = {
                    item: archive.read(item) for item in archive.namelist() if item.startswith("docs/")
                }
            if phase.startswith("2"):
                docs = {k: archive.read(k + ".md").decode() for k in SECTIONS}
                assert name in validate(docs)
                assert all(
                    archive.read(key) == value == Path(key).read_bytes() for key, value in frozen.items()
                )
                assert not any(
                    key.endswith((".private", ".local", ".zst", ".dump", ".cp"))
                    for key in archive.namelist()
                )
                if name in current:
                    assert all(archive.read(key) == Path(key).read_bytes() for key in archive.namelist())
            print(name, "verified")
    print(len(captures), "evidence files and", len(frozen), "earlier documents verified")


if __name__ == "__main__":
    verify()
