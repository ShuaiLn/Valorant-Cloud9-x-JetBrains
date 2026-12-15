"""Private inventory only. Never request source data or refresh historical evidence."""

from collections import defaultdict
from hashlib import sha256
from pathlib import Path

import orjson

from backend.config import require_starter
from benchmarks.feasibility import PIN, Index, Offline


def inputs():
    require_starter()
    idx = Index(rev=PIN, store=Offline())
    meta = orjson.loads(Path("docs/phase-5-supplement.json").read_bytes())
    name, digest = meta["captures"]["support"]
    payload = (idx.store.root / "benchmarks" / name).read_bytes()
    if sha256(payload).hexdigest() != digest:
        raise ValueError("Historical evidence changed")
    records = orjson.loads(payload)["records"]
    groups = defaultdict(set)
    for games in idx.games.values():
        for g in games:
            groups[g["map"]].add(g["patch"])
    return groups, records


def audit():
    groups, records = inputs()
    catalog_patches = defaultdict(set)
    for key, record in records.items():
        catalog_patches[key.split("/")[0]].add(".".join(record["catalog"].split(".")[:2]))
    for name, patches in sorted(groups.items()):
        checked = [records[f"{name}/{p}"] for p in patches if f"{name}/{p}" in records]
        if any(r["overlay"] or r["floor"] or r["independentPairedError"] is not None for r in checked):
            raise ValueError("Inspect historical controls and asset rights before changing registration")
        print(name, len(patches), len(checked), len(catalog_patches[name] & patches))
    print("Indexed combinations", sum(map(len, groups.values())), "historical screens", len(records))


if __name__ == "__main__":
    audit()
