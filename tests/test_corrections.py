import json
import re
from pathlib import Path

import pytest

from scripts.echocore_corrections import SPEC, check


@pytest.fixture
def graph():
    return json.loads((SPEC / "Delivery-Graph.json").read_bytes())


def test_no_shortcut(graph):
    check(graph)
    with pytest.raises(ValueError, match="held"):
        check(graph, resume=True)
    tasks = graph["correctionGate"]["tasks"]
    tasks[0]["status"] = "NOT_RUN"
    tasks[1]["status"] = "IN_PROGRESS"
    with pytest.raises(ValueError, match="skipped"):
        check(graph)


@pytest.mark.parametrize("field,value", [("credit", 1), ("status", "PASS"), ("ownerAuthorization", "PENDING")])
def test_false_credit(graph, field, value):
    if field == "status":
        graph["correctionGate"]["tasks"][8]["status"] = "NOT_RUN"
    graph["correctionGate"][field] = value
    with pytest.raises(ValueError):
        check(graph)


def test_hard_edges(graph):
    graph["packages"][7]["hard"].pop()
    with pytest.raises(ValueError, match="package dependencies"):
        check(graph)


def test_frontend_source_closure():
    from scripts.package import sources

    allowed = {p.resolve() for p in sources()}
    entry = Path("frontend/src/main.tsx").resolve()
    pending = [entry]
    visited = set()
    dependency = re.compile(r"""(?:\bfrom\s*|@?import\s*\(?\s*|new URL\(\s*)["'](\.[^"'?]+)""")
    while pending:
        source = pending.pop()
        if source in visited:
            continue
        visited.add(source)
        assert source in allowed
        if source.suffix in {".tsx", ".css"} and source != entry:
            assert source.is_relative_to(entry.parent / "echocore")
        for spec in dependency.findall(source.read_text("utf8")):
            stem = (source.parent / spec).resolve()
            candidates = [stem, stem / "index.ts", stem / "index.tsx", *(Path(str(stem) + ext) for ext in (".tsx", ".ts", ".json"))]
            match = next((p for p in candidates if p.is_file()), None)
            assert match, (source, spec)
            pending.append(match)
    assert entry.parent / "device-worker.ts" in visited
