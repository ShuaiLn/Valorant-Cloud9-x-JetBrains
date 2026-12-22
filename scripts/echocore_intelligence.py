"""Verify the EC-08 dependencies and restore an exclusive source checkpoint."""
import json
from pathlib import Path
from scripts.echocore_findings import SPEC, inventory, recover
from scripts.validate import require

RECORD = Path("docs/echocore/3.3/changes-ec08-001.json")


def verified_inputs():
    graph = json.loads((SPEC / "Delivery-Graph.json").read_bytes())
    entry = next(node for node in graph["packages"] if node["id"] == "EC-08")
    require(set(entry["hard"]) == {"EC-05", "EC-06"}, "EC-08 dependency drift")
    ledger = (SPEC / "Progress.md").read_text(encoding="utf-8")
    for node in entry["hard"]:
        require(any(line.startswith(f"| {node} |") and "COMPLETED" in line
                    for line in ledger.splitlines()), "Unaccepted dependency")
    names = set(json.loads(RECORD.read_bytes()))
    names.update({RECORD.as_posix(), "docs/echocore/3.3/EC-08.md",
                  "scripts/echocore_intelligence.py"})
    return inventory(names)


if __name__ == "__main__":
    recover(verified_inputs(), "EC08")
