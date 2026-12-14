"""Verify real, scope-specific evidence without disclosing private records."""

import argparse
import json
import math
from pathlib import Path

from scripts.package import sources
from scripts.recovery import ROOT
from scripts.revision import digest, sha
from scripts.validate import require


def parity(records, mask):
    require(set(records) == {"local", "preview", "edge", "browser"}, "Missing real environment")
    require(records["preview"].get("protected") in {302, 307, 401, 403}, "Missing protection")
    require(records["preview"]["version"] == records["local"]["version"], "Source version drift")
    for env in ("local", "preview"):
        data = records[env]
        require(data["digest"] == mask and len(data["runs"]) == 6, "Changed cohort or observations")
        cpu = [r["processMs"] for r in data["runs"]]
        require(
            all(math.isfinite(v) and v >= 0 for v in cpu)
            and sum(cpu) > 0
            and (env != "preview" or min(cpu) > 0),
            "Missing runtime CPU measurement",
        )
        require(data["before"] and data["after"], "Missing SQL samples")
        for run in data["runs"]:
            require(
                0 < run["bytes"] <= 512 * 1024 and 0 < run["wallMs"] < 2000 and 0 < run["rss"] < 10**9,
                "Read budget exceeded",
            )
    for env in ("edge", "browser"):
        data = records[env]
        require(data["firstDigest"] == mask and not data["errors"], "Wrong browser evidence")
        require(
            {(w, t) for w, t, c in data["modes"] if c >= 4.5}
            == {(w, t) for w in [360, 1366] for t in ["light", "dark", "system"]},
            "Missing UI evidence",
        )
        require(
            len(data["samples"]) >= 4 and all(s["renderMs"] < 100 for s in data["samples"]),
            "Interaction budget exceeded",
        )


def verify(scope="account"):
    from analytics.stream import unpack
    from backend.config import require_starter
    from backend.fusion import digest as canonical
    from benchmarks.feasibility import report

    manifest = json.loads(Path("docs/phase-4-metrics.json").read_bytes())
    files = {p.as_posix(): sha(p) for p in sources()}
    require(
        digest(json.dumps(files, sort_keys=True).encode()) == manifest["inputs_sha256"], "Build mismatch"
    )
    records = {}
    for name, h in manifest["evidence"].items():
        path = ROOT / "benchmarks" / name
        require(path.name == name and sha(path) == h, "Changed capture")
        records[name.split("-")[1]] = json.loads(path.read_bytes())
    parity(records, manifest["masks"])
    require_starter()
    campaign = unpack(ROOT / "processed" / (manifest["campaign"] + ".pack"))
    require(campaign["cursor"] == len(campaign["parts"]) == 10, "Incomplete campaign")
    require(
        canonical(report(campaign["parts"])) == campaign["reportDigest"] == manifest["report"],
        "Campaign mismatch",
    )
    print("Verified input digest, four real captures, field parity, interaction budgets and T5 report.")
    if scope == "eligibility":
        print("4I field eligibility only. Runtime CPU measured. No account or capacity verdict.")
        return True
    if manifest["platformActiveCpuSeconds"] is None:
        print("BLOCKED: platform Active CPU evidence missing. Process CPU is reported separately.")
        return False
    print("Account reconciliation requires separate review of provenance and outstanding holds.")
    return False


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--scope", choices=("eligibility", "account"), default="account")
    raise SystemExit(0 if verify(parser.parse_args().scope) else 2)
