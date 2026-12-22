"""Check the EC-11 graph and restore a source-only image to an exclusive directory."""

import json
from pathlib import Path

from scripts.echocore_briefing import RECORD as BRIEFING
from scripts.echocore_findings import SPEC, inventory, recover
from scripts.echocore_intelligence import RECORD as PRIOR
from scripts.echocore_simulation import RECORD as SIMULATION
from scripts.validate import require

RECORD = Path("docs/echocore/3.3/changes-ec11-001.json")


def verified_inputs():
    graph = json.loads((SPEC / "Delivery-Graph.json").read_bytes())
    entry = next(node for node in graph["packages"] if node["id"] == "EC-11")
    require(set(entry["hard"]) == {"EC-02", "EC-04", "EC-10"}, "EC-11 dependency drift")
    ledger = (SPEC / "Progress.md").read_text(encoding="utf-8")
    for node in entry["hard"]:
        require(
            any(line.startswith(f"| {node} |") and "COMPLETED" in line for line in ledger.splitlines()),
            "Unaccepted dependency",
        )
    names = set(json.loads(PRIOR.read_bytes())) | set(json.loads(RECORD.read_bytes()))
    names.update(
        {
            PRIOR.as_posix(),
            RECORD.as_posix(),
            "docs/echocore/3.3/EC-08.md",
            "docs/echocore/3.3/EC-11.md",
            "scripts/echocore_intelligence.py",
        }
    )
    names.update(json.loads(SIMULATION.read_bytes()))
    names.update({SIMULATION.as_posix(), "docs/echocore/3.3/EC-09.md"})
    names.update(json.loads(BRIEFING.read_bytes()))
    names.update({BRIEFING.as_posix(), "docs/echocore/3.3/EC-10.md"})
    result = inventory(names)
    completed = [line.split("|")[1].strip() for line in ledger.splitlines()
                 if line.startswith("| EC-") and "COMPLETED" in line]
    require(len(completed) == len(set(completed)) and "EC-12" not in completed,
            "Unexpected package transition")
    return result


if __name__ == "__main__":
    recover(verified_inputs(), "EC11")
