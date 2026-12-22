"""Verify the EC-12 transition and restore the explicit EC-11 plus EC-12 inventory."""

import json
import re
from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile

from scripts.echocore_findings import ROOT, SPEC, inventory, recover
from scripts.revision import inventory as history
from scripts.validate import LEAK, read, require

BASE = ROOT / "EchoCore-EC11-20261221-221018" / "source.zip"
PIN = "3b5bf8bbd0ab049d2742dc5f2f1b5e08ec285318e0483e5a8d3034e71500ccad"
RECORD = Path("docs/echocore/3.3/changes-ec12-001.json")
HANDOFF = RECORD.with_name("EC-12.md")


def verified_inputs():
    graph, states = history(read())
    require(len(graph) == 78 and sum(v[0] == "COMPLETED" for v in states.values()) == 72,
            "Historical count drift")
    nodes = json.loads((SPEC / "Delivery-Graph.json").read_bytes())["packages"]
    require(nodes[-1]["id"] == "EC-12" and set(nodes[-1]["hard"]) == {"EC-10", "EC-11"},
            "Final dependencies")
    ledger = SPEC / "Progress.md"
    lines = ledger.read_text("utf8").splitlines()
    completed = [line.split("|")[1].strip() for line in lines
                 if line.startswith("| EC-") and "COMPLETED" in line]
    for node in nodes:
        name = node["id"]
        require(completed.count(name) == 1 or (name == "EC-12" and name not in completed),
                "Incomplete or duplicate dependency")
        if name != "EC-00":
            row = [line for line in lines if f"| E2E-{name}-R |" in line]
            require(len(row) == 1 and (name not in completed or row[0].count("PASS") == 3),
                    "Reconstruction evidence " + name)
    require(sha256(BASE.read_bytes()).hexdigest() == PIN, "EC-11 recovery pin")
    changes = json.loads(RECORD.read_bytes())
    with ZipFile(BASE) as prior:
        names = set(prior.namelist())
        for name, pair in changes.items():
            before = sha256(prior.read(name)).hexdigest() if name in names else None
            require(before == pair["prior"], "Prior input " + name)
        for name in names - changes.keys() - {ledger.as_posix(), "scripts/echocore_pins.py"}:
            require(prior.read(name) == Path(name).read_bytes(), "Unrecorded change " + name)
    names.update(changes)
    names.update([RECORD.as_posix(), HANDOFF.as_posix()])
    assets = list(Path("frontend/dist/assets").glob("*.js"))
    require(assets and not list(Path("frontend/dist").rglob("*.map")), "Build output")
    for path in [*assets, *(Path(name) for name in changes), HANDOFF, ledger]:
        require(not re.search(LEAK, path.read_text("utf8")), "Exposure check " + path.name)
    print(len(assets), "checked scripts,", len(completed) - 1, "completed plus EC-00")
    return inventory(names)


if __name__ == "__main__":
    recover(verified_inputs(), "EC12")
