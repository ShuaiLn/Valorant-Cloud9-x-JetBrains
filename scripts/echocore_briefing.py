"""Check the EC-10 graph and restore a source-only image to an exclusive directory."""

import json
from pathlib import Path

from scripts.echocore_findings import SPEC, inventory, recover
from scripts.echocore_intelligence import RECORD as PRIOR
from scripts.echocore_simulation import RECORD as SIMULATION
from scripts.validate import require

RECORD = Path("docs/echocore/3.3/changes-ec10-001.json")


def verified_inputs():
    graph = json.loads((SPEC / "Delivery-Graph.json").read_bytes())
    entry = next(node for node in graph["packages"] if node["id"] == "EC-10")
    require(set(entry["hard"]) == {"EC-08", "EC-09", "EC-07"}, "EC-10 dependency drift")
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
            "docs/echocore/3.3/EC-10.md",
            "scripts/echocore_intelligence.py",
        }
    )
    names.update(json.loads(SIMULATION.read_bytes()))
    names.update({SIMULATION.as_posix(), "docs/echocore/3.3/EC-09.md"})
    return inventory(names)


if __name__ == "__main__":
    recover(verified_inputs(), "EC10")
