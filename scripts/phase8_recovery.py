"""Create once or verify the P8.1 source image. Never move a deployment or promote work."""

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile

from scripts.phase8_amendment import ADDITIONS, KEY, PARENT_HASH, RECORD
from scripts.phase8_checkpoint import CATALOG, MANAGEMENT
from scripts.recovery import FOLDER, ROOT, compare, verify_zip
from scripts.revision import ASSURANCE, inventory, sha
from scripts.validate import read, require, validate


def inputs():
    docs = read()
    print(validate(docs, "5.0"))
    graph, states = inventory(docs)
    require(
        len(graph) == 78
        and sum(map(len, graph.values())) == 278
        and all(
            state == ("PLANNED" if p.startswith("9") else "BLOCKED" if p == "8F" else "COMPLETED")
            for p, (state, _) in states.items()
        ),
        "Dependency or scope drift",
    )
    record = json.loads(RECORD.read_bytes())
    parent = verify_zip(FOLDER / (record["parent"] + ".zip"), PARENT_HASH)
    require(len(parent) == 536 and not set(parent).intersection(ADDITIONS), "Parent drift")
    compare(
        Path.cwd(), {k: v for k, v in parent.items() if k not in MANAGEMENT | {"scripts/revision.py"}}
    )
    for pattern in (r"HANDOFF-\d[A-Z]-\d{3}", r"\]\(([^)]+)\)"):
        require(
            set(re.findall(pattern, parent["AGENTS.md"].decode()))
            <= set(re.findall(pattern, docs["AGENTS"])),
            "Instruction history drift",
        )
    require(24000 <= Path("AGENTS.md").stat().st_size <= 28000, "Instruction budget")
    require(all(KEY in docs[k[:-3]] for k in MANAGEMENT), "Incomplete handoff")
    return parent.keys() | ADDITIONS


def seal(target, names):
    from scripts.artifacts import private_values

    sidecar = Path(str(target) + ".sha256")
    require(not target.exists() and not sidecar.exists(), "Preserve checkpoint")
    tracked = subprocess.check_output(
        ["git", "ls-files", "-z", "--cached", "--others", "--exclude-standard"]
    )
    require(set(tracked.decode().rstrip("\0").split("\0")) | {CATALOG} == names, "Workspace drift")
    base = json.loads(ASSURANCE.read_bytes())
    for name, expected in base["captures"].items():
        require(Path(name).name == name and sha(ROOT / "benchmarks" / name) == expected, "Capture drift")
    forbidden = private_values()
    entries = {}
    for name in sorted(names):
        path = Path(name)
        require(not path.is_symlink() and path.resolve().is_relative_to(Path.cwd()), "Unsafe path")
        data = path.read_bytes()
        require(not any(value in data for value in forbidden), "Private material")
        entries[name] = data
    with ZipFile(target, "x", ZIP_DEFLATED) as bundle:
        for name, data in entries.items():
            bundle.writestr(name, data)
    with sidecar.open("x", encoding="ascii") as out:
        print(sha(target), target.name, file=out)


def check(create=False):
    names = inputs()
    require(len({name.casefold() for name in names}) == len(names), "Case collision")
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
    print(KEY, len(files), target.stat().st_size, sha(target), "Restored and compared. Release held.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--create", action="store_true")
    check(parser.parse_args().create)
