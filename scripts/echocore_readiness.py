"""Evaluate a dated EC-00 evidence record offline. Never promote a package or contact a host."""

import argparse
import hashlib
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GRAPH = ROOT / "EchoCore-Engineering-Specs" / "Delivery-Graph.json"
BRANCH = "celeste-eureka"
PROJECT = "valorant-cloud9-x-jet-brains"
PREVIEW_ORIGIN = f"https://{PROJECT}-git-{BRANCH}-ning17.vercel.app"

# Record status codes only. Never save response bodies, requests or credentials.
HTTP_RESULTS = {
    "anonymousRootHTTP": {302, 307, 401, 403},
    "rootHTTP": {200},
    "healthHTTP": {200},
    "sessionHTTP": {401},  # Signed out, behind platform protection.
    "sameOriginHTTP": {200},
    "foreignOriginHTTP": {403},
    "loginHTTP": {200},
    "allowedReadHTTP": {200},
    "deniedActionHTTP": {401, 403, 404},
}
CHECKS = {
    "DEV": (
        "repository",
        "preservation",
        "isolatedWorktree",
        "integration",
        "validator",
        "build",
        "tests",
        "rollback",
    ),
    "CONFIG": ("gitIntegration", "productionBinding", "buildRules", "previewRouting", "predecessor"),
    "ISOLATION": (
        "variableScopes",
        "origins",
        "sessions",
        "database",
        "dispatch",
        "crossReadDenied",
        "crossWriteDenied",
        "frontendClean",
    ),
    "PREVIEW": (
        "ownerGitBuild",
        "protected",
        "persistentAlias",
        "login",
        "allowedRead",
        "deniedAction",
        "productionUnchanged",
    ),
}


def revision(ref):
    return subprocess.check_output(["git", "rev-parse", "--verify", ref], cwd=ROOT, text=True).strip()


def evaluate(record, main, development):
    """A successful build cannot stand in for smoke tests on the same protected alias."""
    checks = {}
    for group, fields in CHECKS.items():
        evidence = record.get(group, {})
        outcomes = [evidence.get(field) for field in fields]
        if "FAIL" in outcomes:
            checks[group] = "FAIL"
        elif all(value == "PASS" for value in outcomes):
            checks[group] = "PASS"
        elif all(value is None or value == "NOT_RUN" for value in outcomes):
            checks[group] = "NOT_RUN"
        else:
            checks[group] = "BLOCKED"

    if not (
        record.get("main") == main
        and record.get("development") == development
        and all(re.fullmatch("[0-9a-f]{40}", sha) for sha in (main, development))
    ):
        checks["DEV"] = "FAIL"
    preview = record.get("PREVIEW", {})
    if preview and not (
        preview.get("branch") == BRANCH
        and preview.get("sha") == development
        and preview.get("environment") == "preview"
        and preview.get("project") == PROJECT
        and preview.get("project") == record.get("project")
        and preview.get("build")
        and preview.get("build") == preview.get("aliasBuild")
        and preview.get("alias") == PREVIEW_ORIGIN
    ):
        checks["PREVIEW"] = "FAIL"
    # A working GET can coexist with a rejected browser Origin on every sign-in.
    for field, expected in HTTP_RESULTS.items():
        if field in preview and preview[field] not in expected:
            checks["PREVIEW"] = "FAIL"
    if checks["PREVIEW"] == "PASS" and (
        not HTTP_RESULTS.keys() <= preview.keys() or record.get("checkout") != development
    ):
        checks["PREVIEW"] = "BLOCKED"
    return checks


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("record", type=Path)
    args = parser.parse_args()
    gate = json.loads(GRAPH.read_bytes())["developmentGate"]
    if gate["allOf"] != list(CHECKS) or gate["developmentBranch"] != BRANCH:
        raise SystemExit("Review changed EC-00 requirements.")
    record = json.loads(args.record.read_bytes())
    if hashlib.sha256((ROOT / "UIUX plan.md").read_bytes()).hexdigest() != record.get("planSha256"):
        raise SystemExit("Plan changed since this observation.")
    if (
        revision("HEAD") != record.get("checkout")
        or subprocess.check_output(["git", "branch", "--show-current"], cwd=ROOT, text=True).strip()
        != BRANCH
    ):
        raise SystemExit("Reconcile development tips before reviewing this record.")
    result = evaluate(
        record, revision("refs/remotes/origin/main"), revision("refs/remotes/origin/" + BRANCH)
    )
    for name, status in result.items():
        print(name, status)
    if result != record.get("status"):
        raise SystemExit("Recorded decision differs from the supplied evidence.")
    if any(value != "PASS" for value in result.values()):
        raise SystemExit("EC-00 blocked")
    print("Recorded EC-00 checks passed for these refs. No status was changed.")


if __name__ == "__main__":
    main()
