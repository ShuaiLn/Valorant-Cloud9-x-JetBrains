"""Verify the EC-05 transition and create an exclusive source-only restore."""

import hashlib
import json
import subprocess
from datetime import datetime
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

from scripts.echocore_pins import checked_predecessor
from scripts.package import sources
from scripts.validate import require

BASE = "530e176"
ROOT = Path("D:/ValorantIntelligenceData/checkpoints")
SPEC = Path("EchoCore-Engineering-Specs")
RECORD = Path("docs/echocore/3.3/changes-ec05-001.json")


def inventory(extra=()):
    checked_predecessor()
    graph = json.loads((SPEC / "Delivery-Graph.json").read_bytes())
    packages = graph["packages"]
    ids = [p["id"] for p in packages]
    require(len(ids) == len(set(ids)) == 13, "Package inventory")
    for i, package in enumerate(packages):
        require(set(package["hard"]) <= set(ids[:i]), "Dependency order")
    require(set(next(p for p in packages if p["id"] == "EC-05")["hard"]) >=
            {"EC-03", "EC-04", "EC-07"}, "EC-05 dependencies")
    prior = subprocess.check_output(["git", "ls-tree", "-rz", "--name-only", BASE])
    names = set(prior.decode().strip("\0").split("\0"))
    names.update(json.loads(RECORD.read_bytes()))
    names.update({RECORD.as_posix(), "docs/echocore/3.3/EC-05.md"})
    names.update(extra)
    actual = subprocess.check_output(
        ["git", "ls-files", "--cached", "--others", "--exclude-standard", "-z"]
    ).decode().strip("\0").split("\0")
    require(set(actual) == names and len(names) == len({n.casefold() for n in names}),
            "Review changed inventory")
    for name in names:
        path = Path(name)
        require(not path.drive and not path.is_absolute() and ".." not in path.parts
                and ":" not in name and name == path.as_posix() and path.is_file()
                and path.resolve() == Path.cwd().resolve() / name, "Unsafe member")
    print(len(names), "members,", len(sources()), "deployment inputs,", len(ids), "graph nodes")
    return sorted(names)


def recover(names, package="EC05"):
    require(package in ("EC05", "EC08", "EC09", "EC10", "EC11", "EC12"), "Unexpected checkpoint")
    folder = ROOT / datetime.now().strftime(f"EchoCore-{package}-%Y%m%d-%H%M%S")
    folder.mkdir(exist_ok=False)
    target = folder / "source.zip"
    with ZipFile(target, "x", ZIP_DEFLATED) as archive:
        for name in names:
            archive.write(name, name)
    checksum = hashlib.sha256(target.read_bytes()).hexdigest()
    sidecar = folder / "SHA256SUMS.txt"
    with sidecar.open("x", encoding="ascii") as handle:
        handle.write(f"{checksum}  source.zip\n")
    restored = folder / "restored"
    restored.mkdir(exist_ok=False)
    with ZipFile(target) as archive:
        require(archive.namelist() == names and archive.testzip() is None, "CRC or inventory")
        for name in names:
            member = restored / name
            require(member.resolve().is_relative_to(restored.resolve()), "Unsafe restore")
            member.parent.mkdir(parents=True, exist_ok=True)
            with member.open("xb") as handle:
                handle.write(archive.read(name))
            require(member.read_bytes() == Path(name).read_bytes(), "Restore mismatch")
    require(sidecar.read_text().split() == [hashlib.sha256(target.read_bytes()).hexdigest(),
                                           target.name], "Digest mismatch")
    print(folder.name, checksum, "verified")


if __name__ == "__main__":
    recover(inventory())
