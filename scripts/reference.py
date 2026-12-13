"""Prepare a small VCT Reference benchmark projection in the isolated database."""

import argparse
import os
import time
from hashlib import sha256

import duckdb
import httpx
import orjson
import psycopg
from psycopg.types.json import Jsonb

from backend.config import POLICY, ROOT, settings

URL = "https://vct-reference.com/dataset/vct.duckdb"
FILE = ROOT / "cache/vct.duckdb"


def fetch():
    start = time.perf_counter()
    tmp = FILE.with_suffix(".part")
    with httpx.Client(follow_redirects=True, timeout=30) as client:
        for attempt in range(3):
            try:
                with client.stream("GET", URL) as r, tmp.open("wb") as f:
                    r.raise_for_status()
                    for chunk in r.iter_bytes(65536):
                        if f.tell() + len(chunk) > 64 * 2**20:
                            raise ValueError("Dataset exceeded size allowance")
                        f.write(chunk)
                if tmp.read_bytes()[8:12] != b"DUCK":
                    raise ValueError("Unexpected database format")
                break
            except httpx.HTTPError:
                if attempt == 2:
                    raise RuntimeError("Reference service unavailable") from None
                time.sleep(2**attempt)
    tmp.replace(FILE)
    print(
        "Downloaded", FILE.stat().st_size, "bytes in", round(time.perf_counter() - start, 3), "seconds"
    )


def sample():
    if not POLICY["vct_summary"][2]:
        raise PermissionError("Storage disabled")
    with duckdb.connect(
        str(FILE), read_only=True, config={"enable_external_access": False, "threads": 2}
    ) as db:
        matches = db.execute("""SELECT match_id,epoch_ms(utc_timestamp),l.team_name,r.team_name
            FROM matches JOIN teams l ON team0_id=l.team_id JOIN teams r ON team1_id=r.team_id
            WHERE status='final' AND utc_timestamp IS NOT NULL AND EXISTS
            (SELECT 1 FROM rounds WHERE rounds.match_id=matches.match_id)
            ORDER BY utc_timestamp DESC,match_id DESC LIMIT 12""").fetchall()
        data = []
        for mid, ms, left, right in matches:
            rows = db.execute(
                """SELECT game_id,map_name,round_num,winner_team,side,outcome
              FROM rounds JOIN maps USING(match_id,game_id) WHERE match_id=? AND winner_team IN (0,1)
              ORDER BY game_id,round_num""",
                [mid],
            ).fetchall()
            data.append({"id": str(mid), "ms": ms, "teams": [left, right], "rounds": rows})
    return {"version": sha256(FILE.read_bytes()).hexdigest(), "matches": data}


def seed():
    if not FILE.exists():
        fetch()
    data = sample()
    direct = os.environ["DIRECT_DATABASE_URL"]
    if settings.local:
        from urllib.parse import urlsplit

        if urlsplit(direct).hostname != "127.0.0.1":
            raise ValueError("Wrong database")
    elif os.environ.get("VERCEL_ENV") != "preview" or "sslmode=require" not in direct:
        raise ValueError("Expected isolated preview configuration")
    with psycopg.connect(direct) as db:
        db.execute(
            """INSERT INTO private.sample(revision,payload) VALUES(%s,%s)
          ON CONFLICT(singleton) DO UPDATE SET revision=excluded.revision,payload=excluded.payload""",
            (data["version"], Jsonb(data["matches"])),
        )
    print(
        data["version"],
        len(data["matches"]),
        sum(len(m["rounds"]) for m in data["matches"]),
        len(orjson.dumps(data)),
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--refresh", action="store_true")
    if parser.parse_args().refresh:
        fetch()
    seed()
