"""Release checks over dated observations. Completion is never an input to a health verdict."""

import argparse
import json
from datetime import UTC, datetime
from pathlib import Path

from scripts.validate import require

RANK = ("NOT_APPLICABLE", "HEALTHY", "UNKNOWN", "DEGRADED", "BLOCKED", "FAILED")
CONTEXT = ("build", "grant", "schema", "configuration", "dependencies")
DETAILS = (
    "expected",
    "observed",
    "method",
    "at",
    "trigger",
    "evidence",
    "issue",
    "impact",
    "workaround",
    "owner",
)
KEY = ("package", "capability", "environment")


def instant(value):
    date = datetime.fromisoformat(value)
    require(date.tzinfo, "Missing timezone")
    return date


def verdict(graph, requirements, observations, target, environment, now=None):
    """Evaluate a named scope. Include each inherited check once, even in a diamond."""
    now = now or datetime.now(UTC)
    scope = {target}
    for package in reversed(graph):
        if package in scope:
            scope.update(graph[package])
    expected = {}
    for spec in requirements:
        key = tuple(spec[k] for k in KEY)
        require(key not in expected and key[0] in graph, "Invalid health scope")
        require(all(spec[k] for k in CONTEXT) and type(spec["required"]) is bool, "Missing context")
        expected[key] = spec
    latest = {}
    ids = set()
    for entry in observations:
        key = tuple(entry[k] for k in KEY)
        require(key in expected and entry["id"] not in ids, "Unexpected observation")
        ids.add(entry["id"])
        require(all(entry.get(k) for k in DETAILS + CONTEXT), "Incomplete health evidence")
        status = entry["status"]
        require(status in RANK and instant(entry["at"]) <= now, "Invalid health observation")
        previous = latest.get(key)
        if previous is not None:
            require(instant(previous["at"]) < instant(entry["at"]), "Out-of-order retest")
        if status == "NOT_APPLICABLE":
            require(entry.get("exclusion") and not expected[key]["required"], "Missing exclusion")
        if status == "HEALTHY":
            require(
                entry.get("authorized") is True
                and entry.get("passed") is True
                and entry.get("consumersPassed") is True,
                "Missing acceptance",
            )
            if previous is not None:
                require(entry.get("retestOf") == previous["id"], "Missing linked retest")
        latest[key] = entry
    findings = []
    for key, spec in expected.items():
        if key[0] not in scope or key[2] != environment:
            continue
        obs = latest.get(key, {})
        state = obs.get("status", "UNKNOWN")
        if any(obs.get(k) != spec[k] for k in CONTEXT) or (
            obs.get("expires") and instant(obs["expires"]) <= now
        ):
            state = "UNKNOWN"
        isolated = (
            state != "UNKNOWN"
            and obs.get("fallbackPassed") is True
            and obs.get("consumersPassed") is True
        )
        veto = state != "HEALTHY" and (spec["required"] or not isolated)
        findings.append({"scope": key, "status": state, "veto": veto, "observation": obs.get("id")})
    for missing in sorted(scope - {f["scope"][0] for f in findings}):
        findings.append(
            {"scope": (missing, "unassessed", environment), "status": "UNKNOWN", "veto": True}
        )
    blocked = [f for f in findings if f["veto"]]
    return {
        "allowed": not blocked,
        "worst": max((f["status"] for f in blocked), key=RANK.index, default="HEALTHY"),
        "findings": findings,
        "unknowns": [f["scope"] for f in findings if f["status"] == "UNKNOWN"],
    }


def release(target, environment):
    from scripts.revision import inventory
    from scripts.validate import read, validate

    docs = read()
    header = validate(docs, "5.0")
    graph, states = inventory(docs)
    require(target in graph, "Unknown target")
    data = json.loads(Path("docs/phase-4-health.json").read_bytes())
    specs, observations = [], []
    for record in data["checks"]:
        spec = {**data["environments"][record["environment"]], **record}
        history = spec.pop("history")
        specs.append(spec)
        for obs in history:
            observations.append({**{k: spec[k] for k in KEY}, **obs})
    report = verdict(graph, specs, observations, target, environment)
    report["historical"] = header
    report["complete"] = states[target][0] == "COMPLETED"
    report["allowed"] = bool(report["allowed"] and report["complete"])
    return report


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("target")
    parser.add_argument("environment", choices=["local", "preview", "judge"])
    args = parser.parse_args()
    result = release(args.target, args.environment)
    print(json.dumps(result, indent=2))
    raise SystemExit(0 if result["allowed"] else 1)
