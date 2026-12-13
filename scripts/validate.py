"""Read-only cross-check of the six handoff files. No automatic promotion."""

import re
from itertools import pairwise
from pathlib import Path

SIZES = (5, 6, 6, 5, 7, 7, 4, 6, 6, 6)
PHASES = [f"{i}{chr(65 + j)}" for i, n in enumerate(SIZES) for j in range(n)]
SECTIONS = {
    "MASTER_PLAN": [
        "Document control",
        "Locked requirements",
        "Requirement traceability",
        "Review log",
        "Architecture and resource",
        "Detailed implementation",
        "Complete 58-Sub-Phase",
        "Testing Strategy",
    ],
    "AGENTS": ["4.2 Mandatory", "4.3 Permanent", "Local verification", "Review log"],
    "PROGRESS": [
        "Current summary",
        "Resume Development Here",
        "Tracker",
        "Phase totals",
        "Development records",
    ],
    "DECISIONS": ["Register", "Review log"],
    "KNOWN_ISSUES": ["Verification register", "Defects and blockers", "Review log"],
    "BENCHMARKS": ["Method", "Measurements", "Review log"],
}
ALLOWED = {
    "PLANNED": {"IN_PROGRESS", "SUPERSEDED"},
    "IN_PROGRESS": {"IMPLEMENTED", "BLOCKED", "PARTIALLY_COMPLETED", "VERIFYING"},
    "IMPLEMENTED": {"VERIFYING", "IN_PROGRESS", "BLOCKED"},
    "VERIFYING": {"COMPLETED", "PARTIALLY_COMPLETED", "BLOCKED", "IN_PROGRESS"},
    "BLOCKED": {"IN_PROGRESS", "PARTIALLY_COMPLETED"},
    "PARTIALLY_COMPLETED": {"IN_PROGRESS", "VERIFYING", "BLOCKED"},
    "COMPLETED": {"REOPENED", "SUPERSEDED"},
    "REOPENED": {"IN_PROGRESS", "BLOCKED", "VERIFYING"},
    "SUPERSEDED": set(),
}
REF = r"\b(?:REQ-[A-Z]+-\d{3}|ADR-\d{3}|VERIFY-\d{3}|ISSUE-\d{3}|BM-\d[A-Z]-\d{3})\b"
LEAK = (
    r"(?i)(?:postgres(?:ql)?://[^/\s]+:[^/\s]+@|(?:sk-|gh[pousr]_|github_pat_)[a-z0-9_-]{18,}|(?:API_KEY|SECRET|DATABASE_URL|ACCESS_CODE_PEPPER|GITHUB_TOKEN|ADMIN_ACCESS_HASH)\s*[:=]\s*['"
    + '"'
    + r"]?[A-Za-z0-9_./+-]{6,}|-----BEGIN [A-Z ]*PRIVATE KEY)"
)


def read():
    return {k: Path(k + ".md").read_text(encoding="utf8") for k in SECTIONS}


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


def validate(docs):
    headers = set()
    for name, sections in SECTIONS.items():
        data = docs[name]
        for s in sections:
            require(re.search(r"^#+ .*?" + re.escape(s), data, re.MULTILINE), name + " missing " + s)
        require(not re.search(LEAK, data), name + " may contain a secret")
        headers.add(data.splitlines()[2])
    require(len(headers) == 1, "Interrupted handoff")
    header = headers.pop()
    match = re.fullmatch(
        r"Revision 4\.2 \| Reviewed (\S+) \| (HANDOFF-(\d[A-Z])-\d{3}) \| (\d+)/58 \| Last completed (\S+)",
        header,
    )
    require(match and match[3] in PHASES, "Invalid handoff")
    plan = docs["MASTER_PLAN"]
    progress = docs["PROGRESS"]
    keys = []
    for name, pattern, minimum in (
        ("MASTER_PLAN", r"^\| (REQ-[A-Z]+-\d{3}) \|", 360),
        ("DECISIONS", r"^### (ADR-\d{3}) ", 28),
        ("KNOWN_ISSUES", r"^\| ((?:VERIFY|ISSUE)-\d{3}) \|", 20),
        ("BENCHMARKS", r"^### (BM-\d[A-Z]-\d{3}) ", 0),
    ):
        ids = re.findall(pattern, docs[name], re.MULTILINE)
        require(len(ids) >= minimum, name + " incomplete register")
        keys.extend(ids)
    require(len(set(keys)) == len(keys), "Duplicate ID")
    for name, txt in docs.items():
        missing = set(re.findall(REF, txt)) - set(keys)
        require(not missing, f"{name} unresolved references {missing}")
        for p in re.findall(r"(?:HANDOFF-|BM-)(\d[A-Z])-\d+", txt):
            require(p in PHASES, "Invalid phase reference")
    stages = re.findall(r"^\| (\d[A-Z]) \| [^|\n]+ \| (\w+) \| ([^|\n]+) \|$", progress, re.MULTILINE)
    require([p for p, _, _ in stages] == PHASES, "Stage inventory")
    require(re.findall(r"^## Phase (\d[A-Z]) —", plan, re.MULTILINE) == PHASES, "Master plan stages")
    complete = []
    records = dict(
        re.findall(
            r"^### (HANDOFF-\d[A-Z]-\d{3})[^\n]*\n(.*?)(?=^### HANDOFF-|\Z)",
            progress,
            re.MULTILINE | re.DOTALL,
        )
    )
    require(
        len(records) == len(re.findall(r"^### HANDOFF-", progress, re.MULTILINE)),
        "Duplicate or malformed handoff",
    )
    for name, doc in docs.items():
        reviews = set(re.findall(r"\bHANDOFF-\d[A-Z]-\d{3}\b", doc.split("\n", 3)[-1]))
        require(reviews == set(records), "Handoff inventory mismatch in " + name)
    if not match[2].endswith("-000"):
        require(match[2] in records, "Missing current record")
        for name, data in docs.items():
            require(match[2] in data.split("\n", 3)[-1], "Missing review " + name)
    for p, status, history in stages:
        steps = history.split(" > ")
        require(
            steps[0] == "PLANNED"
            and steps[-1] == status
            and all(y in ALLOWED.get(x, ()) for x, y in pairwise(steps)),
            p + " invalid transition",
        )
        if status in {"COMPLETED", "BLOCKED", "PARTIALLY_COMPLETED", "REOPENED"}:
            ids = [k for k in records if k.startswith("HANDOFF-" + p + "-")]
            require(ids, p + " missing evidence")
            record = records[ids[-1]]
            for field in (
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
                f"BM-{p}-",
                status,
            ):
                require(field in record, p + " missing " + field)
            if status == "COMPLETED":
                require("PASS" in record and "Blockers none" in record, p + " failed gate")
                require(
                    re.search(
                        r"^### BM-"
                        + p
                        + r"-\d{3} .*?(?:MEASURED_LOCAL|MEASURED_PREVIEW|NOT_APPLICABLE)",
                        docs["BENCHMARKS"],
                        re.MULTILINE,
                    ),
                    p + " missing result",
                )
                if p in ("0D", "0E"):
                    require(
                        re.search(
                            r"^### BM-" + p + r"-\d{3} .*MEASURED_PREVIEW",
                            docs["BENCHMARKS"],
                            re.MULTILINE,
                        ),
                        "Preview missing",
                    )
                complete.append(p)
            else:
                require(re.search(r"(?:ISSUE|VERIFY)-\d+", record), p + " missing blocker")
    for line in docs["KNOWN_ISSUES"].splitlines():
        if line.startswith("| ISSUE-") and " | Blocking | " in line:
            require(not any(" | " + p + " | " in line for p in complete), "Unresolved blocker")
    require(
        int(match[4]) == len(complete) and match[5] == (complete[-1] if complete else "None"),
        "Progress mismatch",
    )
    overall = re.search(r"Overall completion is (\d+)/58 \(([\d.]+)%\)", progress)
    if overall:
        require(
            int(overall[1]) == len(complete) and float(overall[2]) == round(100 * len(complete) / 58, 2),
            "Overall progress mismatch",
        )
    finished = 0
    for i, n in enumerate(SIZES):
        count = sum(p[0] == str(i) for p in complete)
        finished += count == n
        require(f"- Phase {i} {count}/{n} ({100 * count / n:g}%)" in progress, "Phase totals")
    require(f"Completed phases {finished}/10" in progress, "Phase count")
    for k, assigned, status in re.findall(
        r"^\| (REQ-\S+) \| [^|\n]+ \| ([^|\n]+) \| (\w+) \|$", plan, re.MULTILINE
    ):
        require(
            status in ALLOWED and all(p in PHASES for p in re.findall(r"\d[A-Z]", assigned)),
            k + " invalid status or phase",
        )
        if status == "COMPLETED":
            require(
                all(p in complete for p in re.findall(r"\d[A-Z]", assigned)), k + " premature completion"
            )
    return header


if __name__ == "__main__":
    print("Validated six files and 58 stages.", validate(read()))
