"""Continue the Phase 4 delivery protocol for the approved Phase 5 packages."""

import json
import re
from datetime import datetime
from pathlib import Path

from scripts.recovery import checkpoint
from scripts.revision import LIVE, inventory, sha
from scripts.validate import read, require, validate

HEALTH = Path("docs/phase-4-health.json")


def save(path, value):
    path.write_bytes((json.dumps(value, indent=2, ensure_ascii=False) + "\n").encode())


def change(docs, tag, status, evidence):
    for k, s in docs.items():
        lines = s.splitlines()
        lines[4] = lines[4].rsplit(" | ", 1)[0] + f" | {tag} {status}**"
        if k == "PROGRESS":
            for i, line in enumerate(lines):
                if line.startswith("| " + tag + " |") and line.count("|") == 7:
                    lines[i] = line.rsplit(" | ", 2)[0] + f" | {status} | {evidence} |"
        docs[k] = "\n".join(lines) + "\n"


def publish(docs, live, ledger):
    originals = {p: p.read_bytes() for p in (LIVE, HEALTH, *(Path(k + ".md") for k in docs))}
    try:
        save(LIVE, live)
        save(HEALTH, ledger)
        validate(docs, "5.0")
        for k in sorted(docs, key=lambda key: key == "PROGRESS"):
            Path(k + ".md").write_bytes(docs[k].encode())
        print(validate(read(), "5.0"))
    except Exception:
        for p, b in originals.items():
            if p.read_bytes() != b:
                p.write_bytes(b)
        raise


def start(tag, note):
    docs = read()
    validate(docs, "5.0")
    live = json.loads(LIVE.read_bytes())
    graph, states = inventory(docs)
    require(
        tag.startswith("5")
        and live["next"] == tag
        and states[tag][0] == "PLANNED"
        and all(states[p][0] == "COMPLETED" for p in graph[tag]),
        "Dependency mismatch",
    )
    now = datetime.now().astimezone().isoformat(timespec="seconds")
    change(docs, tag, "IN_PROGRESS", "Pending " + tag)
    live["packages"][tag] = {"history": ["PLANNED", "IN_PROGRESS"], "started": now, "trace": "WP-" + tag}
    for k in docs:
        docs[k] += (
            f"\n{now} · {tag} IN_PROGRESS. Prior checkpoint and dependencies verified. {note} Preserve O1 and 4I budgets.\n"
        )
    publish(docs, live, json.loads(HEALTH.read_bytes()))


def review(
    tag,
    *,
    nexttag,
    adr,
    req,
    subject,
    summary,
    decision,
    issue,
    components,
    api,
    tests,
    metric,
    expected,
    observed,
    fallback,
    nextstep,
    proof,
    manifest,
    report,
    checks,
    withheld,
    blocker=None,
):
    docs = read()
    validate(docs, "5.0")
    ledger = json.loads(HEALTH.read_bytes())
    live = json.loads(LIVE.read_bytes())
    require(live["next"] == tag and tag.startswith("5"), "Unexpected package")
    record = live["packages"].pop(tag)
    require(record["history"][-1] == "IN_PROGRESS", "Not active")
    live["packages"][tag] = record
    code = f"HANDOFF-{tag}-{1 + len(record.get('prior', [])):03d}"
    bm = code.replace("HANDOFF", "BM")
    now = datetime.now().astimezone().isoformat(timespec="seconds")
    capture = json.loads(Path(manifest).read_bytes())
    require(
        set(observed) == {"local", "preview"} and len(capture["evidence"]) >= 4, "Missing environments"
    )
    for name, h in capture["evidence"].items():
        from scripts.recovery import ROOT

        require(Path(name).name == name and sha(ROOT / "benchmarks" / name) == h, "Changed observation")
    for env, build in (("local", capture["inputs"]), ("preview", capture["build"])):
        ctx = ledger["environments"][env]
        ctx.update(
            build=build,
            dependencies=tag + " · " + manifest,
            grant="GRID Starter · project participants and judge evaluation on device",
        )
        passed = observed[env]["passed"]
        obs = dict(
            ctx,
            id=code + "-" + env,
            at=now,
            status="HEALTHY" if passed else "BLOCKED",
            method="API, browser and historical controls",
            expected=expected,
            observed=observed[env]["evidence"],
            trigger="Build, source, configuration or grant change",
            evidence=bm,
            issue=blocker or "VERIFY-033",
            impact="Authorized scope only",
            workaround=fallback,
            owner="Developer",
            expires="2027-02-03T23:00:00Z",
            authorized=True,
            passed=passed,
            consumersPassed=passed,
        )
        previous = next(
            (
                item
                for item in ledger["checks"]
                if item["package"] == tag
                and item["environment"] == env
                and item["capability"] == subject
            ),
            None,
        )
        if previous:
            previous.update(ctx)
            obs["retestOf"] = previous["history"][-1]["id"]
            previous["history"].append(obs)
        else:
            ledger["checks"].append(
                dict(ctx, package=tag, capability=subject, environment=env, required=True, history=[obs])
            )
    if not blocker:
        require(
            all(r["passed"] for r in observed.values()) and all(v == "PASS" for v in checks.values()),
            "Unpassed check",
        )
    else:
        require(nexttag == tag and any(v != "PASS" for v in checks.values()), "Wrong resume point")
    state = "BLOCKED" if blocker else "VERIFYING"
    change(docs, tag, state, bm)
    record["history"] += ["IMPLEMENTED", "VERIFYING"] + (["BLOCKED"] if blocker else [])
    record.update(
        handoff=code,
        checked=now,
        checks=checks,
        files={p: sha(p) for p in [manifest, report, *proof]},
        withheld=withheld,
    )
    prefix = code + " · "
    status = (
        "Blockers none for eligible projections. PASS." if not blocker else "Blocked by " + blocker + "."
    )
    logs = {
        "MASTER_PLAN": prefix + "WP-" + tag + " · " + summary + " " + fallback,
        "AGENTS": prefix + "See [delivery and reproduction](" + report + "). " + nextstep,
        "DECISIONS": "### " + adr + " " + subject + "\n\n" + prefix + decision,
        "KNOWN_ISSUES": (f"| {blocker} | Blocking | {tag} | {issue} |\n\n" if blocker else "")
        + prefix
        + "VERIFY-033 · "
        + issue
        + " "
        + fallback
        + " Preserve VERIFY-010 and VERIFY-037.",
        "BENCHMARKS": "### "
        + bm
        + " · MEASURED_LOCAL and MEASURED_PREVIEW · "
        + now[:10]
        + "\n\n"
        + prefix
        + metric
        + " [Evidence]("
        + report
        + "). "
        + tests,
        "PROGRESS": f"""### {code} · {tag} {state}

- Objective · {req}, REQ-REVIEW-006. {adr}. {summary}
- Components · {components}. Database · Reuse schema 015. API · {api}. Environment · Local and protected Preview.
- Tests · {status} {tests} {bm}.
- Evidence · {now}. Six-file agreement. [Measured scope]({report}). Use scripts.recovery and the linked verification commands.
- Limits · {issue} {fallback} VERIFY-010 remains withheld.
- Owner · See linked limitations. Next · {nextstep}""",
    }
    for k, line in logs.items():
        docs[k] += "\n" + line + "\n"
    if not blocker:
        if record.get("prior"):
            docs["KNOWN_ISSUES"] = docs["KNOWN_ISSUES"].replace(
                "| ISSUE-003 | Blocking | 4E |",
                "| ISSUE-003 | Resolved for eligible device processing | 4E |",
            )
        original = LIVE.read_bytes()
        try:
            save(LIVE, live)
            validate(docs, "5.0")
        finally:
            LIVE.write_bytes(original)
        change(docs, tag, "COMPLETED", bm)
        record["history"].append("COMPLETED")
        docs["PROGRESS"] = docs["PROGRESS"].replace(
            "### " + code + " · " + tag + " VERIFYING", "### " + code + " · " + tag + " COMPLETED"
        )
    live["next"] = nexttag
    count = sum(st[0] == "COMPLETED" for st in inventory(docs)[1].values())
    total = f"{count}/78 ({100 * count / 78:.2f}%)"
    for k, s in docs.items():
        ls = s.splitlines()
        if not blocker:
            ls[4] = (
                f"**Revision 5.0 | APPROVED Phase 5 | {total} | Last completed {tag} | {code} | {tag} COMPLETED**"
            )
        if k == "PROGRESS":
            ls[8] = (
                f"Completed phases {6 if count == 43 else 5}/10. Overall completion is {total}. Historical Completion includes 22 frozen results. See [current handoff](#phase-5-operations) for Current Health and the [GRID grant](docs/phase-5-authorization.json). The following Phase 3 records are historical."
            )
            ls[28] = (
                f"{nextstep} Resume {nexttag} only after new authorization and integrity verification."
                if count == 43
                else f"Resume {nexttag} after integrity verification. {nextstep}"
            )
            ls[30] = (
                f"Latest archive is {tag}, record {code[-3:]}. Preserve earlier archives and sidecars. See [recovery](docs/phase-4-management.md)."
            )
        s = "\n".join(ls) + "\n"
        if k == "PROGRESS":
            s = re.sub(
                r"^- Phase 5 · [^\n]+",
                f"- Phase 5 · {count - 34}/9 ({100 * (count - 34) / 9:g}%)",
                s,
                flags=re.MULTILINE,
            )
        docs[k] = s
    publish(docs, live, ledger)
    result = checkpoint(True)
    require(checkpoint() == result, "Archive recheck failed")
    print(result)
