"""Verify the final P8.1 source transaction against its owner-approved predecessor."""

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from scripts.phase8_amendment import COMPLETION, KEY, PARENT_HASH, RECORD, TRACE
from scripts.phase8_checkpoint import MANAGEMENT
from scripts.phase8_recovery import seal
from scripts.recovery import FOLDER, ROOT, compare, verify_zip
from scripts.revision import inventory
from scripts.validate import read, require, validate

NEW = {COMPLETION, "scripts/phase8_final.py"}
CHANGED = MANAGEMENT | {RECORD.as_posix(), TRACE, "scripts/phase8_amendment.py"}


def inputs():
    docs = read()
    print(validate(docs, "5.0"))
    graph, states = inventory(docs)
    require(
        len(graph) == 78
        and sum(map(len, graph.values())) == 278
        and all(
            state == ("PLANNED" if p.startswith("9") else "COMPLETED")
            for p, (state, _) in states.items()
        ),
        "Completion drift",
    )
    record = json.loads(RECORD.read_bytes())
    parent = verify_zip(FOLDER / (record["parent"] + ".zip"), PARENT_HASH)
    require(len(parent) == 544 and not NEW.intersection(parent), "Wrong parent")
    compare(Path.cwd(), {name: data for name, data in parent.items() if name not in CHANGED})
    require(
        Path(TRACE).read_bytes().splitlines()[:-1] == parent[TRACE].splitlines()[:-1],
        "Earlier trace changed",
    )
    for pattern in (r"HANDOFF-\d[A-Z]-\d{3}", r"\]\(([^)]+)\)"):
        require(
            set(re.findall(pattern, parent["AGENTS.md"].decode()))
            <= set(re.findall(pattern, docs["AGENTS"])),
            "Instruction history drift",
        )
    require(24000 <= Path("AGENTS.md").stat().st_size <= 28000, "Instruction budget")
    require(
        all(KEY in docs[k[:-3]] and COMPLETION in docs[k[:-3]] for k in MANAGEMENT), "Incomplete handoff"
    )
    require("ISSUE-008 | Deferred to release | 8F" in docs["KNOWN_ISSUES"], "Missing access hold")
    names = NEW | parent.keys()
    require(len(names) == len({n.casefold() for n in names}), "Case collision")
    return names


def check(create=False):
    names = inputs()
    target = FOLDER / (KEY + ".zip")
    if create:
        seal(target, names)
    files = verify_zip(target)
    require(files.keys() == names, "Wrong inventory")
    compare(Path.cwd(), files)
    with TemporaryDirectory(dir=ROOT / "temporary") as folder:
        root = Path(folder)
        require(not any(root.iterdir()), "Nonempty restore")
        with ZipFile(target) as bundle:
            bundle.extractall(root)
        compare(root, files)
        require(
            {p.relative_to(root).as_posix() for p in root.rglob("*") if p.is_file()} == names,
            "Restored inventory",
        )
        subprocess.run([sys.executable, "-B", "-m", "scripts.validate"], cwd=root, check=True)
    print(KEY, len(files), target.stat().st_size, "Restored and compared. Release held.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--create", action="store_true")
    check(parser.parse_args().create)
