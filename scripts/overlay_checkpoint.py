"""Create once or verify the local historical overlay recovery point."""

import argparse
from collections import Counter
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile

from scripts.package import sources
from scripts.recovery import FOLDER, ROOT, compare, verify_zip
from scripts.revision import inventory, sha
from scripts.validate import read, require, validate

NAME = "HANDOFF-5G-001-S3"
S2 = "8569a29ce5859d9742a210018905da29b99595a6a4bf17acae3890bd05a7451a"
PLAN = "3e49a8b69a6c22911cbd4d32efde1316834c3f74402f568bc5936a4bcf650c15"
# Include the local authentication, heatmap and replay maintenance since S2.
EXTRA = {
    "benchmarks/geometry_screen.py",
    "benchmarks/heatmap_inventory.py",
    "docs/heatmap-evidence.md",
    "docs/spatial-compatibility.md",
    "frontend/heatmap-audit.mjs",
    "frontend/overlay-check.mjs",
    "frontend/spatial-check.mjs",
    "frontend/src/ReplayBoard.tsx",
    "frontend/src/heat-plane.ts",
    "frontend/src/heatmap.test.ts",
    "frontend/src/map-changes.json",
    "frontend/src/overlay-catalog.json",
    "frontend/src/spatial.test.ts",
    "frontend/src/spatial.ts",
    "scripts/overlay_checkpoint.py",
    "tests/test_production_auth.py",
    "tests/test_spatial_support.py",
}


def checkpoint(create=False):
    docs = read()
    validate(docs, "5.0")
    graph, states = inventory(docs)
    counts = Counter(v[0] for v in states.values())
    require(len(graph) == 78 and counts == {"COMPLETED": 43, "PLANNED": 35}, "Inventory drift")
    require(sha("MASTER_PLAN.md") == PLAN, "Changed master plan")
    parent = verify_zip(FOLDER / "HANDOFF-5G-001-S2.zip", S2)
    names = parent.keys() | EXTRA
    compare(
        Path.cwd(),
        {
            k: v
            for k, v in parent.items()
            if k.startswith(("docs/", "valorant_versioned_price_catalog/"))
        },
    )
    target = FOLDER / (NAME + ".zip")
    sidecar = Path(str(target) + ".sha256")
    with TemporaryDirectory(dir=ROOT / "temporary") as temp:
        root = Path(temp)
        if create:
            from scripts.artifacts import check, private_values

            require(not target.exists() and not sidecar.exists(), "Recovery point exists")
            forbidden = private_values()
            raw = {}
            for name in sorted(names):
                f = Path(name)
                require(not f.is_symlink() and f.resolve().is_relative_to(Path.cwd()), "Unsafe path")
                data = f.read_bytes()
                require(not any(v in data for v in forbidden), "Private content in " + name)
                raw[name] = data
            # Exercise the allowlist without replacing earlier package measurements.
            bundle = root / "inputs.zip"
            with ZipFile(bundle, "x", ZIP_DEFLATED) as z:
                for f in sources():
                    z.writestr(f.as_posix(), raw[f.as_posix()])
            check(bundle)
            with ZipFile(target, "x", ZIP_DEFLATED) as z:
                for name, data in raw.items():
                    z.writestr(name, data)
            with sidecar.open("x", encoding="ascii") as out:
                print(sha(target), target.name, file=out)
        files = verify_zip(target)
        require(files.keys() == names, "Recovery inventory drift")
        compare(Path.cwd(), files)
        with ZipFile(target) as z:
            z.extractall(root / "restored")
        compare(root / "restored", files)
    print(NAME, counts, len(files), sha(target))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--create", action="store_true")
    checkpoint(parser.parse_args().create)
