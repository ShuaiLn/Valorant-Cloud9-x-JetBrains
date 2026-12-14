"""Validate the owner's read-only seed and emit only compact in-game price facts."""

import argparse
import csv
import hashlib
import io
import json
import re
import sqlite3
from collections import Counter, defaultdict
from datetime import date
from pathlib import Path

SEED = Path("valorant_versioned_price_catalog")
TARGET = Path("frontend/src/price-data.ts")
TABLES = ("catalog_metadata", "item", "source", "price_event", "price_interval")
# Independently read Riot patch notes, linked in the supplementary report.
CHECKS = {
    300: {
        "frenzy": 450,
        "judge": 1850,
        "bulldog": 2050,
        "shorty": 150,
        "stinger": 950,
        "bucky": 850,
        "marshal": 950,
        "ares": 1550,
        "operator": 4700,
        "guardian": 2250,
        "jett__cloudburst": 200,
    },
    602: {"stinger": 1100},
    611: {"shorty": 300},
    800: {"outlaw": 2400},
    910: {"regen_shield": 650},
    1006: {"yoru__fakeout": 200},
    1200: {"bandit": 600},
    1306: {"warden": 2900},
}


def require(ok):
    if not ok:
        raise ValueError("Price catalog integrity or coverage failure")


def patch_key(label):
    require(re.fullmatch(r"(0|[1-9]\d?)\.\d{1,2}", label))
    major, minor = label.split(".")
    return int(major) * 100 + int(minor)


def tables(folder):
    db = sqlite3.connect(
        (folder / "price_catalog.sqlite").resolve().as_uri() + "?mode=ro&immutable=1", uri=True
    )
    try:
        db.execute("PRAGMA trusted_schema=OFF")
        require(db.execute("PRAGMA integrity_check").fetchall() == [("ok",)])
        require(not db.execute("PRAGMA foreign_key_check").fetchall())
        require(
            {r[0] for r in db.execute("SELECT name FROM sqlite_master WHERE type='table'")}
            == set(TABLES)
        )
        out = {}
        for table in TABLES:
            result = db.execute("SELECT * FROM " + table)
            fields = [x[0] for x in result.description]
            raw = list(
                csv.reader(io.StringIO((folder / (table + ".csv")).read_text(encoding="utf-8-sig")))
            )
            rows = result.fetchall()
            require(
                fields == raw[0]
                and Counter(map(tuple, raw[1:]))
                == Counter(tuple("" if x is None else str(x) for x in r) for r in rows)
            )
            out[table] = [dict(zip(fields, r, strict=True)) for r in rows]
        require(
            len(db.execute("SELECT * FROM ability_observations").fetchall())
            + len(db.execute("SELECT * FROM weapon_armor_catalog").fetchall())
            == len(out["price_event"])
        )
        query = (folder / "README.md").read_text(encoding="utf8").split("```sql")[1].split("```")[0]
        for r in out["price_interval"]:
            for key in (r["valid_from_key"], r["valid_to_key_exclusive"] - 1):
                hit = db.execute(query, {"item_id": r["item_id"], "patch_key": key}).fetchall()
                require(len(hit) == 1 and hit[0][1:3] == (r["price"], r["confidence"]))
        return out
    finally:
        db.close()


def projection(t):
    meta = {r["key"]: r["value"] for r in t["catalog_metadata"]}
    require(meta["catalog_version"] == "0.1.0")
    sources = {r["source_id"]: r for r in t["source"]}
    events = defaultdict(dict)
    intervals = defaultdict(dict)
    for e in t["price_event"]:
        sid, key = e["source_id"], e["patch_key"]
        require(key == patch_key(e["patch"]) and 50 <= key <= 1311)
        require(type(e["new_price"]) is int and e["new_price"] >= 0)
        require(e["old_price"] is None or type(e["old_price"]) is int and e["old_price"] >= 0)
        require(date.fromisoformat(e["patch_date"]) <= date.fromisoformat(meta["retrieved"]))
        require(
            sid in sources
            and (
                (sid == "beta" and e["event_type"] == "baseline" and key == 50)
                or (
                    sources[sid]["kind"] == "riot_patch"
                    and patch_key(sid) == key
                    and sources[sid]["url"].startswith("https://playvalorant.com/")
                )
            )
        )
        require(key not in events[e["item_id"]])
        events[e["item_id"]][key] = e
    for p in t["price_interval"]:
        start, end = p["valid_from_key"], p["valid_to_key_exclusive"]
        require(start == patch_key(p["valid_from_patch"]) and start < end <= 1312)
        require(
            (end == 1312 and p["valid_to_patch_exclusive"] == "13.12 (numeric boundary only)")
            or end == patch_key(p["valid_to_patch_exclusive"])
        )
        require(start not in intervals[p["item_id"]])
        intervals[p["item_id"]][start] = p
    for k, facts in CHECKS.items():
        for item, price in facts.items():
            require(events[item][k]["new_price"] == price)
    data = {}
    for item in t["item"]:
        name = item["item_id"]
        require(re.fullmatch("[a-z_]+", name) and name not in data)
        ability = item["category"] == "ability"
        require(item["category"] in ("weapon", "armor", "ability") and bool(item["agent"]) == ability)
        require(item["unit"] in (("per_paid_charge", "per_bullet") if ability else ("per_item",)))
        require(
            name
            == ((item["agent"].lower() + "__") if ability else "")
            + re.sub("[^a-z]+", "_", item["name"].lower()).strip("_")
        )
        keys = sorted(events[name])
        require(keys and (name not in intervals if ability else sorted(intervals[name]) == keys))
        facts = []
        for i, k in enumerate(keys):
            e = events[name][k]
            if not ability:
                p = intervals[name][k]
                require(p["valid_to_key_exclusive"] == (keys[i + 1] if i + 1 < len(keys) else 1312))
                require(p["price"] == e["new_price"] and p["source_id"] == e["source_id"])
                require(
                    p["confidence"]
                    == (
                        "reconstructed_baseline"
                        if e["source_id"] == "beta"
                        else "official_change_forward_filled"
                    )
                )
                if i:
                    require(e["old_price"] == facts[-1][1])
            facts.append(
                [
                    k,
                    e["new_price"],
                    "baseline"
                    if e["source_id"] == "beta"
                    else "checked"
                    if name in CHECKS.get(k, {})
                    else "seed",
                ]
            )
        data[name] = [item["name"], item["agent"] or "", item["unit"], facts]
    require(set(events) == set(data) and set(intervals) <= set(data))
    return data


def render(data):
    payload = json.dumps(data, separators=(",", ":"), sort_keys=True)
    version = "0.1.0-" + hashlib.sha256(payload.encode()).hexdigest()[:12]
    return (
        "// Generated by scripts.price_catalog. Match credits only.\n"
        f'export const priceVersion = "{version}";\n'
        "export const priceData: Record<string, [string,string,string,[number,number,string][]]> = "
        + payload
        + ";\n"
    )


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("--write", action="store_true")
    cli.add_argument("--snapshot", action="store_true")
    args = cli.parse_args()
    t = tables(SEED)
    data = projection(t)
    if args.snapshot:
        from backend.providers import Assets

        snapshot = Assets().catalog("13.11")
        live = {
            r["displayName"]: r["shopData"]["cost"]
            for k in ("weapons", "gear")
            for r in snapshot[k]
            if r.get("shopData")
        }
        require(live == {v[0]: v[-1][-1][1] for v in data.values() if not v[1]})
        print("Current snapshot only", len(live))
    content = render(data)
    if args.write:
        TARGET.write_text(content, encoding="utf8", newline="\n")
    require(TARGET.read_text(encoding="utf8") == content)
    print({k: len(v) for k, v in t.items()}, "Riot checks", sum(map(len, CHECKS.values())), len(content))
