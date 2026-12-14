"""Bounded signed comparisons of identical local and hosted VCT workloads."""

import os
import socket
import struct
import sys
from hashlib import sha256
from pathlib import Path
from time import perf_counter, process_time

import orjson
import psutil
from fastapi import APIRouter, Request

from .auth import transaction
from .jobs import authorize_dispatch
from .metrics import measurement

router = APIRouter()
SIZES = (1, 3, 5, 10)


def series_result(series):
    result = {}
    for game, name, number, winner, side, outcome, left, right in series["rounds"]:
        row = result.setdefault(
            str(game), {"name": name, "wins": [0, 0], "economy": [0, 0], "samples": [0, 0], "rounds": 0}
        )
        row["rounds"] += 1
        row["wins"][winner] += 1
        for i, value in enumerate((left, right)):
            if value is not None:
                row["economy"][i] += value
                row["samples"][i] += 1
    return result


def compare(workload):
    def batch(n, cache, mode):
        before, started = process_time(), perf_counter()
        groups = [g[:n] for g in workload["groups"]]
        distinct = list(dict.fromkeys(groups[0] + groups[1]))
        fresh = 0
        for key in distinct:
            if key not in cache:
                cache[key] = series_result(workload["series"][key])
                fresh += 1
        teams = []
        for team, group in zip(("Cloud9", "Sentinels"), groups):
            wins = rounds = 0
            for key in group:
                tid = workload["series"][key]["teams"].index(team)
                for game in cache[key].values():
                    wins += game["wins"][tid]
                    rounds += game["rounds"]
            teams.append([wins, rounds])
        data = orjson.dumps(
            [groups, teams, {k: cache[k] for k in distinct}], option=orjson.OPT_SORT_KEYS
        )
        return {
            "n": n,
            "mode": mode,
            "distinct": len(distinct),
            "fresh": fresh,
            "rounds": sum(x[1] for x in teams),
            "digest": sha256(data).hexdigest(),
            "out_bytes": len(data),
            "cpu_s": process_time() - before,
            "elapsed_s": perf_counter() - started,
        }

    incremental = {}
    results = []
    for n in SIZES:
        cold = {}
        for mode, cache in (("cold", cold), ("warm", cold), ("incremental", incremental)):
            results.append(batch(n, cache, mode))
    return results


def package_inventory():
    root = Path(__file__).resolve().parents[1]
    total = count = links = 0
    restricted = False
    if not (root / "api/index.py").is_file():
        raise ValueError("Unknown runtime layout")
    for directory, _, files in os.walk(root, followlinks=False):
        for name in files:
            path = Path(directory) / name
            if path.is_symlink():
                links += 1
                continue
            if path.is_file():
                count += 1
                total += path.stat().st_size
                if (
                    name.endswith((".private", ".zst", ".duckdb", ".pack"))
                    or name in (".env", ".env.preview.local")
                    or path.relative_to(root).as_posix()
                    in ("analytics/stream.py", "analytics/store.py", "backend/history.py")
                ):
                    restricted = True
    return {
        "regular_files": count,
        "unpacked_bytes": total,
        "symlinks": links,
        "restricted": restricted,
        "dependency_inside": Path(orjson.__file__).resolve().is_relative_to(root),
        "region": os.getenv("VERCEL_REGION"),
        "rss": psutil.Process().memory_info().rss,
    }


def received_bytes(connection):
    """Linux tcp_info.tcpi_bytes_received for this checked-out PostgreSQL socket only."""
    if not sys.platform.startswith("linux") or not hasattr(socket, "TCP_INFO"):
        return None
    try:
        with socket.fromfd(connection.fileno(), socket.AF_INET, socket.SOCK_STREAM) as sock:
            info = sock.getsockopt(socket.IPPROTO_TCP, socket.TCP_INFO, 136)
            # Linux UAPI tcp.h has 8 flag bytes, 24 u32 fields and three u64 counters before this field.
            if len(info) >= 136:
                return struct.unpack_from("=Q", info, 128)[0]
    except (OSError, ValueError):
        return None
    return None


@router.post("/internal/preview/measure")
def measure(request: Request, inventory: bool = False):
    authorize_dispatch(request, "inventory." if inventory else "measure.")
    if inventory:
        return package_inventory()
    with measurement() as m:
        with transaction() as db:
            before = received_bytes(db.connection)
            sample = db.execute("""SELECT s.revision,w.payload,octet_length(w.payload::text) AS bytes
                    FROM private.sample s JOIN private.reference_workloads w USING (revision)""").fetchone()
            after = received_bytes(db.connection)
            m["query_tcp_received"] = (
                after - before if before is not None and after is not None and after > before else None
            )
        rows = compare(sample["payload"])
    return {"revision": sample["revision"], "payload_bytes": sample["bytes"], "measure": m, "rows": rows}
