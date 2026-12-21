"""Validate active records without projecting new work into the historical tracker."""

import csv
import hashlib
import json
import re
import subprocess
from functools import lru_cache
from itertools import pairwise
from pathlib import Path
from zipfile import ZipFile

from scripts.validate import ALLOWED, LEAK, REF, SECTIONS, require, validate_legacy

BASE = Path("docs/revision-5-baseline.json")
LIVE = Path("docs/phase-4.json")
COACH = Path("docs/phase-6.json")
ACCEPTED_COMMIT = "1195c2c03331e1ae583d62f9d45867b69e7c35ed"
ROUTING_CHANGES = {
    "backend/ai.py",
    "backend/coach_work.py",
    "backend/jobs.py",
    "backend/reports.py",
    "scripts/revision.py",
}
LAB_CHANGES = {
    "frontend/src/device-worker.ts",
    ".vercelignore",
    "backend/app.py",
    "frontend/src/Shell.tsx",
    "frontend/src/Reports.tsx",
    "backend/advanced.py",
}
ORIGINAL_PLAN = "469566c0e84616cc4a3d9946e3479332cf6a50e3e1f5a6e07957dd2e5e82cd63"
PLAN_SHA = "d8c4340ddf164a2554d5af990f7412b2e3420a542a3a0e0f43c8576b259eb121"
AMENDMENT = Path("docs/phase-7-amendment.json")
AMENDMENT_SHA = "6e792e52c9bc8094f00f0b15c43b4dca430a81e0c34b42483d5b300c60c16c1c"
PRACTICAL = {"7" + p for p in "BCDEGHIJKLMNOP"}
GRID_GRANT = Path("docs/phase-5-authorization.json")
PHASE4_ZIP = "affb5363b7591f4fe5c94b34af8bcc2c25518ea5330f99fb91f26482e3b6dba4"
ARCHIVED = {
    ("4H", "scripts/recovery.py"),
    ("4H", "tests/test_revision.py"),
    ("4I", "docs/phase-4-feasibility.md"),
    ("4I", "benchmarks/feasibility.py"),
    ("4G", "docs/phase-4-report.md"),
    ("4E", "scripts/revision.py"),
    ("4E", "tests/test_device.py"),
}
MARKER = "\n## Phase 4 operations\n"
SIZES = (5, 6, 6, 5, 12, 9, 6, 16, 7, 6)
ROWS = r"^\| (\d[A-Z]) \| ([^|\n]+) \| (P[012]) \| ([^|\n]+) \| (\w+) \| ([^|\n]+) \|$"
CARDS = r"^\| \*\*(\d[A-Z])\*\* ([^|\n]+) \| (P[012]) \| ([^|\n]+) \|"
FROZEN = {f"{i}{chr(65 + j)}" for i, n in enumerate(SIZES[:4]) for j in range(n)}


def digest(data):
    return hashlib.sha256(data).hexdigest()


def sha(path):
    return digest(Path(path).read_bytes())


@lru_cache
def accepted_bytes(name):
    """Read historical inputs independently of the working tree."""
    require(name in ROUTING_CHANGES | LAB_CHANGES | {"AGENTS.md"}, "Unexpected historical source")
    try:
        data = subprocess.check_output(
            ["git", "--no-lazy-fetch", "cat-file", "blob", f"{ACCEPTED_COMMIT}:{name}"],
            stderr=subprocess.DEVNULL,
        )
    except (OSError, subprocess.CalledProcessError):
        from scripts.recovery import FOLDER

        with ZipFile(FOLDER / "PHASE-6-ACCEPTANCE-002.zip") as archive:
            data = archive.read(name)
    return data


def accepted_source(name):
    return digest(accepted_bytes(name))


COMPACT = "2cf9181f5c595902bbd3d2d40eb2bf4af39b60c00f9e3ee0fbfbf12727bf83c5"
LAB_SHA = "8c2097ae76682d870b9b24f5d8ed1bfc1ce5ef5d4e35fe1462978d029eb3e893"
ASSURANCE = Path("docs/phase-8.json")
PARENT_SHA = "73e6d6aa8b2b02eeae74e78fd20773cefeaa9388a3bca0043d5d4c114198a889"
REPLACEMENTS = "008b3a9a26ec11a89fb5dd646cf25de4e6fe738a4376539de133bde2872ba143"


def historical_contract(key, text):
    """Reverse only the approved P7.1 card and tracker edits for the frozen baseline."""
    if key not in {"MASTER_PLAN", "PROGRESS"}:
        return text
    require(sha(AMENDMENT) == AMENDMENT_SHA, "Amendment drift")
    amendment = json.loads(AMENDMENT.read_bytes())
    require(
        amendment["original"] == ORIGINAL_PLAN and set(amendment["scope"]) == PRACTICAL, "Wrong revision"
    )
    for old, new in amendment["edits"].items():
        if key == "PROGRESS":
            if not old.startswith("| **7"):
                continue
            old = old.split(" | ", 3)
            new = new.split(" | ", 3)
            old = " | ".join(old[:3]).replace("** ", " | ").replace("**", "") + " | "
            new = " | ".join(new[:3]).replace("** ", " | ").replace("**", "") + " | "
        require(text.count(new) == 1, "Missing approved practical change")
        text = text.replace(new, old)
    return text


def locked(key, text):
    """Allow edits only to the live slots and appended log. Protect all earlier records."""
    lines = text.split(MARKER)[0].splitlines()
    lines[4] = ""
    if key == "PROGRESS":
        for i in (8, 28, 30):
            lines[i] = ""
        for i, line in enumerate(lines):
            row = re.fullmatch(ROWS, line)
            if row and row[1] not in FROZEN:
                lines[i] = line.rsplit(" | ", 2)[0]
            if re.match(r"^- Phase \d · ", line):
                lines[i] = ""
    return digest("\n".join(lines).encode())


def inventory(docs):
    cards = re.findall(CARDS, docs["MASTER_PLAN"], re.MULTILINE)
    rows = re.findall(ROWS, docs["PROGRESS"], re.MULTILINE)
    require(len(cards) == 78 and [row[:4] for row in rows] == cards, "Work card drift")
    graph, states = {}, {}
    for p, _, _, deps, status, evidence in rows:
        parents = [] if deps == "Existing workstation" else deps.split(", ")
        require(p not in graph and set(parents) <= graph.keys(), "Invalid dependency order")
        require(status in ALLOWED, "Unknown status")
        if status != "PLANNED":
            require(all(states[q][0] == "COMPLETED" for q in parents), p + " prerequisite pending")
        if p in FROZEN:
            require(status == "COMPLETED", "Frozen stage changed")
        elif status == "PLANNED":
            require(evidence == "Pending " + p, "Unverified work")
        graph[p] = parents
        states[p] = status, evidence
    for i, n in enumerate(SIZES):
        require(sum(p[0] == str(i) for p in graph) == n, "Inventory")
    return graph, states


def transitions(steps, frozen=False):
    require(steps and steps[0] == "PLANNED", "Invalid start")
    for a, b in pairwise(steps):
        require(b in ALLOWED.get(a, ()) and not (frozen and a == "COMPLETED"), "Invalid transition")
    return steps[-1]


def contracts(plan):
    routes = {}
    for path, line in re.findall(r"^\| (backend/\w+\.py)[^|]*\| (.+)$", plan, re.MULTILINE):
        for verb, endpoint in re.findall(r"([A-Z]+) \x60([^\x60]+)\x60", line):
            routes.setdefault(path, []).append((verb.lower(), endpoint))
    app = Path("backend/app.py").read_text(encoding="utf8")
    for path, expected in routes.items():
        code = Path(path).read_text(encoding="utf8")
        prefixes = dict(re.findall(r'(\w+) = APIRouter\(prefix="([^"]+)"', code))
        actual = re.findall(r'@(\w+)\.(get|post|patch|delete|put)\(\s*"([^"]*)"', code)
        methods = [
            (m, prefixes.get(router, "") + url.removeprefix("/api/v1")) for router, m, url in actual
        ]
        require(set(expected) <= set(methods), "Missing frozen route in " + path)
        if path != "backend/app.py":
            require(Path(path).stem in app and 'prefix="/api/v1"' in app, "Router missing")
    require(len(routes) == 15, "I3 coverage")
    return routes


def check_record(p, detail, state, refs, progress, historical=sha):
    status, evidence = state
    require(
        p[0] in "45678" and transitions(detail["history"]) == status, "Unauthorized or invalid stage"
    )
    code = detail["handoff"]
    require(re.fullmatch(f"HANDOFF-{p}-[0-9]{{3}}", code), "Wrong handoff")
    bm = code.replace("HANDOFF", "BM")
    require(evidence == bm and bm in refs, "Missing benchmark")
    record = progress.split("### " + code + " ")
    require(len(record) == 2, "Missing or repeated record")
    block = record[1].split("\n### ", 1)[0]
    for word in (
        "Objective",
        "Components",
        "Database",
        "API",
        "Environment",
        "Tests",
        "Evidence",
        "Limits",
        "Owner",
        "Next",
        "Six-file",
        "REQ-",
        "ADR-",
        bm,
        status,
    ):
        require(word in block, p + " missing " + word)
    if status in {"VERIFYING", "COMPLETED"}:
        require(
            detail["checks"] and all(v == "PASS" for v in detail["checks"].values()), "Unpassed checks"
        )
        gates = (
            {"E2E-31", "E2E-32", "E2E-33", "E2E-34", "E2E-35", "E2E-41", "E2E-64"}
            if p == "4H"
            else {"O1-local", "O1-preview", "real", "regression", "security", "recovery", "UI", "W"}
        )
        if p in PRACTICAL:
            require(
                detail.get("revision") == "P7.1" and detail["state"] == status and not detail["holds"],
                "Wrong practical scope",
            )
            gates = (gates - {"O1-preview"}) | {"local-boundary", "specific"}
        if p == "8C" and detail.get("revision") == "P8.1":
            gates = (gates - {"O1-preview"}) | {"protected-subset", "matrix-24", "application-counters"}
        require(gates <= detail["checks"].keys(), "Missing gate")
        require("PASS" in block and "Blockers none" in block and detail["files"], "Missing acceptance")
        for name, value in detail["files"].items():
            # Preserve the evidence bytes that belonged to the original validator.
            path = (
                "docs/phase-4-original-revision.py"
                if p == "4H" and name == "scripts/revision.py"
                else name
            )
            if (p, name) in ARCHIVED:
                path = Path("docs/phase-4-snapshots") / Path(name).name
            actual = (
                accepted_source(name)
                if p.startswith("6") and name in ROUTING_CHANGES | LAB_CHANGES
                else historical(path)
            )
            require(actual == value, "Evidence drift " + name)
    else:
        require(re.search(r"(VERIFY|ISSUE)-\d+", block), "Missing blocker")
    return code


def current(docs):
    # Project the independently pinned EC-01 delta onto the historical checks only.
    from scripts.echocore_pins import checked_predecessor

    sha = checked_predecessor()

    routing = json.loads(Path("docs/worker-routing.json").read_bytes())
    require(ROUTING_CHANGES <= routing.keys(), "Incomplete worker inputs")
    require(sha("docs/phase-7.json") == LAB_SHA, "Phase 7 register drift")
    lab = json.loads(Path("docs/phase-7.json").read_bytes())
    from scripts.phase8_amendment import KEY, REPORT, effective

    assurance = effective(json.loads(ASSURANCE.read_bytes()))
    changes = assurance["changes"]
    prior_pins = {name: entry["prior"] for name, entry in changes.items()}
    require(
        digest(json.dumps(prior_pins, sort_keys=True).encode()) == REPLACEMENTS, "Unexpected replacement"
    )
    require(assurance["sha256"] == PARENT_SHA and assurance["release"] is False, "Parent drift")
    require(assurance["parent"] == lab["checkpoint"] and not assurance["release"], "Wrong boundary")
    for name, entry in changes.items():
        require(entry["current"] == sha(name), "Unrecorded change " + name)

    def prior_sha(name):
        return prior_pins[name] if name in prior_pins else sha(name)

    require(
        lab["release"] is False
        and lab["start"]
        and all(
            re.fullmatch("7[A-P]", p) and d["trace"] == "WP-" + p for p, d in lab["packages"].items()
        ),
        "Invalid Phase 7 scope",
    )
    require(
        set(lab["work"]) == {"7" + c for c in "ABCDEFGHIJKLMNOP"}
        and all(
            item["trace"] == "WP-" + p
            and item["evidence"]
            and item["status"] in ("local", "partial", "withheld")
            for p, item in lab["work"].items()
        ),
        "Incomplete Phase 7 register",
    )
    require(
        LAB_CHANGES <= lab["files"].keys() and set(lab["superseded"]) == set(lab["current"]),
        "Incomplete extended inputs",
    )
    require(lab["approvedPlan"] == PLAN_SHA and lab.get("originalPlan") == ORIGINAL_PLAN, "Plan lineage")
    for name, expected in lab["files"].items():
        require(prior_sha(name) == expected, "Phase 7 input drift " + name)
    for name, text in docs.items():
        if name != "MASTER_PLAN":
            require(lab["checkpoint"] in text and "docs/phase-7.md" in text, "Missing Phase 7 record")
    for name, expected in routing.items():
        if name in lab["superseded"]:
            require(
                name in ROUTING_CHANGES | LAB_CHANGES and lab["superseded"][name] == expected,
                "Unexpected worker replacement",
            )
            expected = lab["current"][name]
        require(prior_sha(name) == expected, "Worker input drift " + name)
    pins = json.loads(BASE.read_bytes())
    live = json.loads(LIVE.read_bytes())
    # Verify the active amendment and restore the historical projection below.
    plan = Path("MASTER_PLAN.md")
    require(
        sha(plan) == PLAN_SHA and plan.read_text(encoding="utf8") == docs["MASTER_PLAN"], "Plan drift"
    )
    coach = json.loads(COACH.read_bytes())
    require(
        list(coach["packages"]) == ["6" + letter for letter in "ABCDEF"]
        and coach["id"] == "PHASE-6-ACCEPTANCE-002"
        and coach["phase6Accepted"] == 6
        and not coach["release"]
        and all(row["state"] == "COMPLETED" and not row["holds"] for row in coach["packages"].values()),
        "Phase 6 register mismatch",
    )
    live["packages"].update(coach["packages"])
    live["packages"].update(lab["packages"])
    require(
        live["approval"] == pins["approval"] and live["approval"]["phase"] == 4, "Missing owner approval"
    )
    approval = live["phase5"]
    grant = json.loads(GRID_GRANT.read_bytes())
    require(
        approval["phase"] == 5
        and approval["revision"] == "5.0"
        and approval["checkpoint"] == "HANDOFF-4G-001"
        and approval["sha256"] == PHASE4_ZIP
        and approval["authorization"] == GRID_GRANT.as_posix()
        and approval["approved"] == grant["recorded"]
        and approval["grantSha256"] == sha(GRID_GRANT),
        "Phase 5 approval mismatch",
    )
    legacy, logs = {}, {}
    for k in SECTIONS:
        if k != "MASTER_PLAN":
            require(KEY in docs[k] and REPORT in docs[k], "Missing amendment")
        require(docs[k].count(MARKER) == 1, "Missing active management section")
        old, logs[k] = docs[k].split(MARKER)
        projection = old.replace(old.splitlines()[4], "")
        if k == "PROGRESS":
            projection = re.sub(ROWS, "", projection, flags=re.MULTILINE)
        legacy[k] = projection
        require(not re.search(LEAK, logs[k]), "Possible credential")
    validate_legacy(legacy)
    graph, states = inventory(docs)
    review = assurance["packages"]
    require(
        list(review) == [p for p in graph if p.startswith("8") and states[p][0] != "PLANNED"],
        "Phase 8 inventory mismatch",
    )
    for p, entry in review.items():
        require(
            entry["trace"] == "WP-" + p
            and entry["dependencies"] == graph[p]
            and entry["history"][-1] == states[p][0],
            "Phase 8 dependency or state drift",
        )
        if states[p][0] in {"COMPLETED", "BLOCKED"}:
            require(
                entry["state"] == states[p][0]
                and (bool(entry["holds"]) == (entry["state"] == "BLOCKED"))
                and entry["files"]
                and all(sha(k) == v for k, v in entry["files"].items()),
                "Phase 8 record drift",
            )
    if assurance.get("checkpoint"):
        require(
            not any(assurance[k] for k in ("automaticSync", "generation", "modelRelease")), "Scope drift"
        )
        require(
            assurance["accepted"] == sum(s == "COMPLETED" for s, _ in states.values()), "Total drift"
        )
        require(
            all(sha(name) == value for name, value in assurance["inputs"].items()), "Phase 8 input drift"
        )
        for p, entry in review.items():
            require(entry["history"][-1] == entry["state"], "Transition drift")
            for hold in entry.get("holds", []):
                require(
                    "| " + hold + " | Blocking | " + p + " |" in docs["KNOWN_ISSUES"], "Missing issue"
                )
        for p in ("8G", "8F"):
            require(
                assurance["pending"][p] == [q for q in graph[p] if states[q][0] != "COMPLETED"],
                "Blocked prerequisite drift",
            )
    live["packages"].update(review)
    edits_path = Path("docs/phase-5-contracts.json")
    require(
        sha(edits_path) == "79c99a3df038be6631cadca2dfee1f34121fe1d2282e6aad92e98db228d41099",
        "Owner amendment drift",
    )
    amendments = json.loads(edits_path.read_bytes())
    for k in SECTIONS:
        original = historical_contract(k, docs[k].split(MARKER)[0])
        if k == "AGENTS":
            require(locked(k, original) == COMPACT, "Compact instructions changed")
            require(len(docs[k].encode()) <= 28_000, "Instruction budget exceeded")
            original = accepted_bytes("AGENTS.md").decode().split(MARKER)[0]
        if k in amendments["edits"]:
            require(locked(k, original) == amendments["locked"][k], k + " amended contract changed")
            for old, new in amendments["edits"][k].items():
                require(original.count(new) == 1, "Missing approved change")
                original = original.replace(new, old)
        require(locked(k, original) == pins["locked"][k], k + " frozen contract changed")
    for path, original in pins["contracts"].items():
        require(sha(path) == original, "Contract drift in " + path)
    with Path("docs/revision-5-trace.csv").open(encoding="utf-8-sig", newline="") as stream:
        work = [r for r in csv.DictReader(stream) if r["Type"] == "Work package"]
    require([r["Canonical ID"] for r in work] == ["WP-" + p for p in graph], "Trace drift")
    contracts(docs["MASTER_PLAN"])
    refs = set(re.findall(REF, "\n".join(legacy.values())))
    for doc, pattern in (
        ("DECISIONS", r"^### (ADR-\d{3}) "),
        ("BENCHMARKS", r"^### (BM-\d[A-Z]-\d{3}) "),
        ("KNOWN_ISSUES", r"^\| ((?:VERIFY|ISSUE)-\d{3}) \|"),
    ):
        for code in re.findall(pattern, logs[doc], re.MULTILINE):
            require(code not in refs, "Duplicate ID")
            refs.add(code)
    done = {p for p, (s, _) in states.items() if s == "COMPLETED"}
    last = "HANDOFF-3E-001"
    reviews = set()
    require(
        set(live["packages"]) == {p for p in graph if p not in FROZEN and states[p][0] != "PLANNED"},
        "Missing package record",
    )
    for p, detail in live["packages"].items():
        if p.startswith(("5", "6")):
            require(detail["trace"] == "WP-" + p, "Incorrect trace")
        status = states[p][0]
        for number, prior in enumerate(detail.get("prior", []), 1):
            old = f"HANDOFF-{p}-{number:03d}"
            require(
                prior["handoff"] == old
                and prior["history"][-1] == "BLOCKED"
                and detail["history"][: len(prior["history"])] == prior["history"],
                "Invalid archived transition",
            )
            reviews.add(
                check_record(p, prior, ("BLOCKED", old.replace("HANDOFF", "BM")), refs, logs["PROGRESS"])
            )
            for name, value in prior["files"].items():
                # The original 8C and 8D attempts already included the Phase 8 fixture changes.
                historical = sha if p in review else prior_sha
                require(historical(name) == value, "Prior evidence drift " + name)
        if status in {"IN_PROGRESS", "IMPLEMENTED"}:
            require(p[0] in "4578" and transitions(detail["history"]) == status, "Invalid start")
            continue
        code = check_record(
            p, detail, states[p], refs, logs["PROGRESS"], sha if p in review else prior_sha
        )
        require(code == f"HANDOFF-{p}-{1 + len(detail.get('prior', [])):03d}", "Wrong recovery sequence")
        reviews.add(code)
        if status == "COMPLETED":
            last = code
    for k, log in logs.items():
        require(not set(re.findall(REF, log)) - refs, k + " unresolved reference")
        require("## Phase 5 operations" in log and approval["approved"] in log, "Missing Phase 5 record")
        expected = (
            {r for r in reviews if not r.startswith(("HANDOFF-6", "HANDOFF-7", "HANDOFF-8"))}
            if k == "MASTER_PLAN"
            else reviews
        )
        require(set(re.findall(r"HANDOFF-[45678][A-Z]-\d{3}", log)) == expected, k + " review mismatch")
    for p in re.findall(
        r"^\| ISSUE-\d+ \| Blocking \| (\d[A-Z]) \|", logs["KNOWN_ISSUES"], re.MULTILINE
    ):
        require(p not in done, "Unresolved blocker")
    total = f"{len(done)}/78 ({100 * len(done) / 78:.2f}%)"
    require(
        sum(p[0] < "7" for p in done) == coach["accepted"] == 49 and len(graph) == coach["inventory"],
        "Phase 6 totals",
    )
    stage = "accepted under P7.1" if all(p in done for p in PRACTICAL) else "active"
    header = f"**Revision 5.0 | Phase 6 accepted · Phase 7 {stage} | {total} | Last completed {last[8:10]} | {last} | "
    active = list(live["packages"])[-1]
    header += active + " " + states[active][0] + "**"
    require(
        all(d.splitlines()[4] == header for k, d in docs.items() if k != "MASTER_PLAN"),
        "Interrupted handoff",
    )
    progress = docs["PROGRESS"]
    require(
        "Overall completion is " + total in progress
        and "Resume only with separate owner authorization" in progress,
        "Summary mismatch",
    )
    finished = 0
    for i, n in enumerate(SIZES):
        count = sum(p[0] == str(i) for p in done)
        finished += count == n
        require(f"- Phase {i} · {count}/{n} ({100 * count / n:g}%)" in progress, "Phase totals")
    require(f"Completed phases {finished}/10" in progress, "Incorrect phase count")
    return header
