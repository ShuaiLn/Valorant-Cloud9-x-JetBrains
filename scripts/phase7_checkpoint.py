"""Verify the local Phase 7 source image without modifying archived plans or recovery members."""

import argparse
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile

from scripts.package import sources
from scripts.recovery import FOLDER, ROOT, compare, verify_zip
from scripts.revision import inventory, sha, PLAN_SHA
from scripts.validate import read, require, validate

KEY = "PHASE-7-LOCAL-001"
PRIOR = "1f1c1d59dc8645b9093da1a0937e08f98b1367928974c458d12dcb70a64cf054"
REGISTER = Path("docs/phase-7.json")
CODE = set(
    """analytics/cohort.py analytics/conditional.py analytics/continuations.py
backend/forecast.py backend/lab.py backend/simulation.py backend/tactics.py
benchmarks/continuations.py benchmarks/forecast.py benchmarks/lab_browser.py benchmarks/phase7.py
frontend/e2e/lab.spec.ts frontend/src/Lab.tsx frontend/src/lab.css frontend/src/phase7.test.ts
frontend/src/phase7.ts tests/test_continuations.py tests/test_lab.py scripts/phase7_checkpoint.py
docs/phase-7.md .vercelignore backend/jobs.py backend/advanced.py backend/app.py
frontend/src/Reports.tsx frontend/src/Replay.tsx frontend/src/Shell.tsx frontend/src/device-worker.ts
scripts/revision.py""".split()
)


def check(create=False):
    docs = read()
    print(validate(docs, "5.0"))
    graph, status = inventory(docs)
    require(
        len(graph) == 78
        and sum(s == "COMPLETED" for s, _ in status.values()) == 49
        and {k for k, (s, _) in status.items() if s == "IMPLEMENTED"} == {"7A", "7F"},
        "Wrong stage",
    )
    lab = json.loads(REGISTER.read_bytes())
    require(
        lab["checkpoint"] == KEY and lab["release"] is False and lab["prior"] == PRIOR, "Wrong image"
    )
    require(
        sha("MASTER_PLAN.md") == PLAN_SHA and set(lab["files"]) == CODE, "Contract or inventory drift"
    )
    prior = verify_zip(FOLDER / "PHASE-6-ACCEPTANCE-002.zip", PRIOR)
    names = (
        prior.keys()
        | CODE
        | {REGISTER.as_posix(), "docs/worker-routing.json", "docs/worker-routing.md"}
        | json.loads(Path("docs/worker-routing.json").read_bytes()).keys()
    )
    target = FOLDER / (KEY + ".zip")
    side = Path(str(target) + ".sha256")
    with TemporaryDirectory(dir=ROOT / "temporary") as tmp:
        if create:
            from scripts.artifacts import check as scan, private_values

            require(not target.exists() and not side.exists(), "Preserve existing archive")
            blocked = private_values()
            entries = {}
            for name in sorted(names):
                p = Path(name)
                require(not p.is_symlink() and p.resolve().is_relative_to(Path.cwd()), "Invalid member")
                content = p.read_bytes()
                require(not any(v in content for v in blocked), "Private content in " + name)
                entries[name] = content
            staging = Path(tmp) / "package.zip"
            with ZipFile(staging, "x", ZIP_DEFLATED) as z:
                for file in sources():
                    z.writestr(file.as_posix(), entries[file.as_posix()])
            scan(staging)
            with ZipFile(target, "x", ZIP_DEFLATED) as z:
                for name, value in entries.items():
                    z.writestr(name, value)
            with side.open("x", encoding="ascii") as stream:
                print(sha(target), target.name, file=stream)
        restored = verify_zip(target)
        require(set(restored) == names, "Unexpected member")
        compare(Path.cwd(), restored)
        with ZipFile(target) as z:
            z.extractall(Path(tmp) / "restore")
        compare(Path(tmp) / "restore", restored)
    print(KEY, len(restored), sha(target), "Local only. Release held.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--create", action="store_true")
    check(parser.parse_args().create)
