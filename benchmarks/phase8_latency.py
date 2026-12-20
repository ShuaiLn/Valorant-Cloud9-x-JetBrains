"""Loopback app timings with source network disabled. Keep private records on D:."""

import json
import sys
import time

from backend.config import settings
from backend.history import directory
from benchmarks.integration import offline
from benchmarks.phase3 import REQUEST, fingerprint
from scripts.revision import sha
from tests.test_phase8 import signed


def measure(call):
    samples = []
    for _ in range(21):
        start = time.perf_counter()
        response = call()
        delta = time.perf_counter() - start
        assert response.status_code == 200 and "no-store" in response.headers["cache-control"]
        samples.append([round(1000 * delta, 2), len(response.content)])
    return {"first": samples[0], "warm": samples[1:], "p95": sorted(samples[1:])[18][0]}


def run():
    sys.addaudithook(offline)
    base = settings.root / "benchmarks"
    hosted = base / "hosted-phase8-1797443731191350400.json"
    assert sha(hosted) == "b754117ddee669caa695ea5df4948882e7c3cde6303f6c2185c7f785314c5962"
    expected = json.loads(hosted.read_bytes())["api"]["comparison"]
    with signed("visitor") as (c, _):
        sid = c.post("scopes/resolve", json=REQUEST).json()["id"]
        endpoint = f"analysis/{sid}/overview"
        assert fingerprint(c.get(endpoint).json()) == expected
        print("Identical team evidence on the protected candidate and local application")
        results = {
            "overview": measure(lambda: c.get(endpoint)),
            "directory": measure(lambda: c.get("scopes/teams")),
            "quality": measure(lambda: c.get(f"analysis/{sid}/quality")),
        }
    with signed("participant") as (c, _):
        team = directory().resolve("Cloud9")
        sid = c.post("scopes/resolve", json={"teams": [team], "modules": ["Results"], "n": 1}).json()[
            "id"
        ]
        match = c.get(f"analysis/{sid}/quality").json()
        mid = match["matchId"]
        params = {
            "scopeId": sid,
            "mapId": match["maps"][0]["mapId"],
            "roundId": match["maps"][0]["rounds"][0],
            "team": match["team"],
            "module": match["module"],
        }
        page = c.get(f"matches/{mid}/replay/windows", params=dict(params, limit=100))
        assert page.status_code == 200 and len(page.content) <= 524288
        event = page.json()["kills"][0]["eventId"]
        results.update(
            search=measure(lambda: c.post("scouting/matches", json={"team": team})),
            snapshot=measure(lambda: c.get(f"kills/{event}/snapshot", params=dict(params, matchId=mid))),
        )
    for name, record in results.items():
        print(name, "first ms and bytes", record["first"], "warm p95 ms", record["p95"])
    path = base / f"phase8-latency-{time.time_ns()}.json"
    with path.open("x") as f:
        json.dump({"comparison": expected, "samples": results}, f)
    print(path.name)


if __name__ == "__main__":
    run()
