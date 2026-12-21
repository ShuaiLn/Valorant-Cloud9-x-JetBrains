"""Offline consistency checks for the EchoCore 3.2 planning bundle."""
import hashlib
import itertools
import json
import re
from graphlib import TopologicalSorter
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def read(name):
    return (ROOT / name).read_text(encoding="utf8")


def load(name):
    return json.loads(read(name))


def check(ok, label):
    if not ok:
        raise ValueError(label)
    print(f"PASS | {label}")


def inspect_markdown(name):
    source = read(name)
    anchors = re.findall(r'<a id="([^"]+)">', source)
    assert len(set(anchors)) == len(anchors)
    for dest in re.findall(r'\]\(([^)]+)\)', source):
        if dest.startswith("#"):
            assert dest[1:] in anchors, (name, dest)
        elif "://" not in dest:
            assert (ROOT / dest.replace("%20", " ")).is_file(), (name, dest)
    assert source.count("```") % 2 == 0, name
    width = None
    for i, line in enumerate(source.splitlines(), 1):
        if line.startswith("|"):
            width = width or line.count("|")
            assert width == line.count("|") and line.endswith("|"), (name, i)
        else:
            width = None


def main():
    plan = read("../UIUX plan.md")
    delivery = read("Delivery-and-Acceptance.md")
    ledger = read("Progress.md")
    matrix = read("Endpoint-Matrix.md")
    graph = load("Delivery-Graph.json")
    mirrors = ["EchoCore-Implementation-Plan.md", "EchoCore-Implementation-Plan-Revision-3.2.md"]
    check(all((ROOT / f).read_bytes() == (ROOT.parent / "UIUX plan.md").read_bytes()
              for f in mirrors), "Three identical plan files")
    for f in [*mirrors, "README.md", "Progress.md", "Delivery-and-Acceptance.md",
              "Evidence-and-Storage.md", "Endpoint-Matrix.md", "Metric-Registry.md",
              "EchoCore-Requirements-Traceability.md", "EchoCore-Revision-3.2-Change-Report.md"]:
        inspect_markdown(f)
    check(True, "Current Markdown tables, code fences and local links")

    cards = graph["packages"]
    ids = [c["id"] for c in cards]
    required = {c["id"]: set(c["hard"]) | {v["id"] for v in cards if v["stage"] < c["stage"]}
                for c in cards}
    check(set(TopologicalSorter(required).static_order()) == {f"EC-{i:02d}" for i in range(13)}
          and len(ids) == len(required) == 13 and required["EC-01"] == {"EC-00"}
          and all(set(ids[:i]) >= required[c["id"]] and c["sequence"] == i for i, c in enumerate(cards)),
          "Readiness gate and 12 packages ordered after prerequisites and prior stages")
    check(re.findall(r"^## .+ · (EC-\d\d)$", plan, re.M) ==
          re.findall(r"^### \d+\. .+ · (EC-\d\d)$", delivery, re.M) ==
          re.findall(r"^\| (EC-\d\d) \|", ledger, re.M) == ids,
          "Plan chapters, delivery cards, graph and progress follow the same sequence")
    for i, card in enumerate(cards):
        assert all(card[k] in delivery for k in ("req", "adr", "verify", "e2e", "frontend",
                                                 "services", "acceptance", "recovery"))
        if i:
            section = plan.split(f'<a id="step-{i}"></a>')[1].split('<a id="step-')[0]
            assert all(card[k] in section for k in ("frontend", "services", "acceptance")), card["id"]
            assert f"| {ids[i]} | {card['stage']} | PLANNED | {', '.join(card['hard'])} |" in ledger
    check(plan[plan.index("## 12. "):].strip() in delivery, "Package scope, reuse and acceptance text")

    gate = graph["developmentGate"]
    keys = ["DEV", "CONFIG", "ISOLATION", "PREVIEW"]
    assert gate["allOf"] == keys and gate["next"] == "EC-01"
    assert gate["productionInspection"] == "read-only" and not graph["releaseVerification"]["blocksImplementation"]
    assert not any(gate[k] for k in ["historicalProductionEvidenceRequired", "productionDeploymentTestRequired", "productionMergeRequired"])
    assert all(f"| {k} | NOT_RUN |" in ledger for k in keys) and "VERIFY-RELEASE · NOT_RUN" in ledger
    for flags in itertools.product([False, True], repeat=5):
        state = dict(zip(keys + ["release"], flags))
        assert all(state[k] for k in gate["allOf"]) == all(flags[:4])
    check(True, "32 readiness combinations and separate owner release checks")

    sizes = [[1920,1080], [1440,900], [1366,768], [1280,720]]
    check(graph["viewports"] == sizes and all(
        f"{w}×{h}" in delivery and f"| {w}×{h} |" in plan for w, h in sizes)
        and len(re.findall(r"^\| \d+×\d+ \|", plan, re.M)) == 4, "Four desktop viewport pairs")
    flat = plan.split("### 1.2 ")[1].split("### 1.3 ")[0]
    check(all(f"| {s} |" in flat for s in ["Main map background", "Data tables", "Radar charts",
                                          "Heatmaps", "AI reports", "Coach Briefing"]),
          "Six flat areas and restricted glass")
    panel = plan.split("### 9.2 ")[1].split("### 9.3 ")[0]
    controls = ["Modified Scenario","Scenario Comparison","Utility Coordination","Sensitivity Analysis",
                "AI Interpretation","Timing Simulator","Reset Changes / Exit What-If"]
    check(re.findall(r"^(\d)\. \*\*(.*?)\*\*", panel, re.M) ==
          [(str(i), item) for i,item in enumerate(controls,1)] and re.search(r"^2\. .*Economy Simulation",panel,re.M)
          and all(n in plan for n in ["Calculation Method","Simulations","Statistical Interval","Assumptions",
                                      "Model Internals","Logs","Performance","Validation Records","Administrator Diagnostics"]),
          "Seven What-If controls, Simulation Details and administration")
    trace = read("EchoCore-Requirements-Traceability.md")
    reqs = re.findall(r"^\| REQ-VISION-45-(\d+) ", trace, re.M)
    spans = re.findall(r"\| S (\d+)(?:-(\d+))? \|", trace)
    check(len(reqs) == len(set(reqs)) == 124 and [i for a,b in spans for i in range(int(a),int(b or a)+1)] == list(range(1,258)),
          "124 unique requirements including all 257 original positions")
    strategy = graph["reconstruction"]
    title = "## Mandatory Frontend Reconstruction Strategy"
    body = plan.split(title, 1)[1].split("## Implementation order", 1)[0]
    reqs = [f"REQ-VISION-45-{i}" for i in range(339, 346)]
    check(plan.index(title) < plan.index("## Implementation order") < plan.index('id="step-0"')
          and strategy["mandatory"] is True and strategy["authority"] == "UIUX plan.md"
          and strategy["principle"] in body and strategy["principle"] in delivery
          and strategy["requirements"] == reqs and strategy["packages"] == ids[1:]
          and re.findall(r"^### (\d+)\. ", body, re.M) == list("1234567")
          and all(req in body and req in trace for req in reqs),
          "Seven controlling requirements precede the implementation sequence")
    fields = strategy["fields"]
    assert set(fields) == {"composition", "replace", "preserve", "engineering",
                           "architecture", "regression", "visual", "removal"}
    assert strategy["foundationGate"] == "EC-01" and strategy["finalGate"] == "EC-12"
    ancestors = {}
    for code in ids:
        ancestors[code] = set(required[code])
        for dep in required[code]:
            ancestors[code].update(ancestors[dep])
    assert all("EC-01" in ancestors[code] for code in ids[2:])
    assert ancestors["EC-12"] == set(ids[:-1])
    for card in cards[1:]:
        code, step, record = card["id"], card["sequence"], card["reconstruction"]
        req, test = record["requirement"], record["test"]
        assert req == f"REQ-VISION-45-{345+int(code[-2:])}" and test == f"E2E-{code}-R"
        assert f"| {step} | {code} | {req} | {test} |" in ledger
        assert any(line.startswith(f"| {req} |") and line.endswith(f"| {code} | {test} |")
                   for line in trace.splitlines())
        for source in (plan, delivery):
            section = source.split(f'<a id="step-{step}"></a>')[1].split('<a id="step-')[0]
            assert section.count(f"#### Reconstruction record · {req} · {test}") == 1, code
            for key, label in fields.items():
                assert record[key].strip() and f"| {label} | {record[key]} |" in section, (code, key)
    check(True, "12 reconstruction records, 96 field mappings, package tests and transitive gates")
    checks = strategy["responsiveChecks"]
    assert checks["additionalClasses"] == ["tablet", "mobile"]
    assert checks["orientations"] == ["portrait", "landscape"]
    assert checks["minimumViewportsPerAdditionalClass"] == 1
    assert all("Responsive behavior is mandatory" in doc for doc in (plan, delivery))
    review = strategy["review"]
    check(len(review) == 11 and all(f"| {area} | {criteria} |" in plan for area, criteria in review.items())
          and all(s not in plan for s in ("Reuse palette, appearance bootstrap",
                                           "All other resolutions, tablet, mobile",
                                           "Reuse existing dashboard and historical outcomes")),
          "Responsive behavior, superseded reuse clauses and eleven EC-12 acceptance dimensions")
    policy = strategy["reusePolicy"]
    check(policy["scope"] == ids[1:] and policy["requirements"] == ["REQ-VISION-45-329", "REQ-VISION-45-342"]
          and all(policy["principle"] in doc for doc in (body, delivery, matrix, read("README.md")))
          and all(policy["example"] in doc for doc in (plan, delivery, trace, ledger))
          and "every new requirement" in review["Functional completeness"]
          and not any(term in plan for term in ("Adapt only missing", "Add only missing", "Extend only missing")),
          "Reuse preserves full feature depth across all packages and tests partial matches")
    metrics = load("metrics.json")
    registry = read("Metric-Registry.md")
    methods = {m["id"]:m for m in metrics["methods"]}
    check(len(methods) == len(metrics["methods"]) == 46 and metrics["common"] in registry and
          all(all(m[k] in registry for k in ["id", "version", "calculationAndUnit", "eligibility", "acceptance"])
              for m in methods.values()), "46 metric definitions and common rules")
    api = load("EchoCore.openapi.json")
    schemas = load("EchoCore.schema.json")["$defs"]
    worker = load("Worker.schema.json")["$defs"]
    ops = [op for verbs in api["paths"].values() for op in verbs.values()]
    check(len(ops) == 14 and all(op["x-package"] in ids and op["operationId"] in matrix and
          op["x-compatibility"][1] in matrix for op in ops) and len(schemas) == 61 and
          worker["FindingScore"] == schemas["FindingScore"] and
          json.loads(json.dumps(api["components"]["schemas"]).replace("#/components/schemas/","#/$defs/")) == schemas,
          "Conditional operation matrix and shared schema definitions")
    assert methods["finding.rank"]["version"] == "reference-v2"
    assert "heatmap.roundFrequency" in methods and "4/10 (40%)" in delivery
    assert "finding sentence + reference score only" in plan and "dedicated detail page" in plan
    check(True, "Descriptive findings, reference score, detail navigation and cell frequency")

    def bounds(k, n):
        z = 1.95996398454
        rate = k/n
        return [round(100*(rate+z*z/(2*n)+sign*z*(rate*(1-rate)/n+z*z/(4*n*n))**0.5)/(1+z*z/n),1)
                for sign in (-1,1)]
    check(round(100*(7-3)/(10-3),1)==57.1 and bounds(60,100)==[50.2,69.1] and
          bounds(80,100)==[71.1,86.7] and "50.2–69.1%" in plan and "71.1–86.7%" in plan,
          "Uniform and Wilson examples")
    manifest = [l.split("  ",1) for l in read("SHA256SUMS.txt").splitlines() if l]
    names = {f.relative_to(ROOT).as_posix() for f in ROOT.rglob("*") if f.is_file()
             and "__pycache__" not in f.parts and f.name != "SHA256SUMS.txt"}
    check(len(names) == len(manifest) and names == {n for _,n in manifest}
          and all(hashlib.sha256((ROOT/n).read_bytes()).hexdigest()==h for h,n in manifest),
          "Complete specification inventory and SHA-256 checksums")


if __name__ == "__main__":
    main()
