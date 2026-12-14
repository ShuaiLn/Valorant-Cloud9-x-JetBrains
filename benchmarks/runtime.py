"""Authenticated service measurements. No provider tokens in inputs or output."""

import json
import math
import os
import re
import statistics
import sys
import time
import uuid
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import httpx


def describe(values):
    return {
        "n": len(values),
        "median": round(statistics.median(values), 6),
        "p95": round(sorted(values)[math.ceil(len(values) * 0.95) - 1], 6)
        if len(values) >= 20
        else None,
        "max": round(max(values), 6),
    }


def probe(client, code, origin):
    def server(r):
        return {
            k: float(v)
            for k, v in re.findall(
                r"(app|process|rss);(?:dur|desc)=([0-9.]+)", r.headers.get("server-timing", "")
            )
        }

    def auth():
        res = client.post("/api/v1/auth/access-code", json={"code": code}, headers={"origin": origin})
        assert res.status_code == 200

    auth()
    body = {"request_key": str(uuid.uuid4())}

    def submit(_):
        start = time.perf_counter()
        res = client.post("/api/v1/jobs", json=body, headers={"origin": origin})
        assert res.status_code == 202, res.status_code
        return res.json()["id"], time.perf_counter() - start, server(res)

    start = time.perf_counter()
    with ThreadPoolExecutor(4) as pool:
        posted = list(pool.map(submit, range(4)))
    ids = {x[0] for x in posted}
    assert len(ids) == 1
    jid = ids.pop()
    polls = 0
    while time.perf_counter() - start < 185:
        time.sleep(1)
        polls += 1
        result = client.get("/api/v1/jobs/updates")
        assert result.status_code == 200
        data = result.json()
        job = next(j for j in data["jobs"] if j["id"] == jid)
        if job["state"] == "COMPLETED":
            break
        assert job["state"] != "FAILED", job["failure"]
    else:
        raise TimeoutError("Job did not complete")
    info = {
        "ack_s": describe([x[1] for x in posted]),
        "distinct_jobs": 1,
        "ack_measurements": [x[2] for x in posted],
        "to_observed_s": time.perf_counter() - start,
        "rounds": job["result"]["rounds"],
        "polls_to_observed": polls,
        "attempts": job["attempts"],
    }
    anchor = job["result"]["matches"][0]["ms"]
    for name, url, params in [
        ("poll", "/api/v1/jobs/updates", {"since": data["since"]}),
        ("reference", f"/api/v1/jobs/{jid}/replay", {"start": anchor - 604800000, "end": anchor}),
    ]:
        timings = []
        measurements = []
        sizes = []
        cpu = time.process_time()
        for _ in range(20):
            start = time.perf_counter()
            r = client.get(url, params=params)
            timings.append(time.perf_counter() - start)
            assert r.status_code == 200 and len(r.content) <= 524288
            assert not r.json()["jobs"] if name == "poll" else r.json()["observations"]
            sizes.append(len(r.content))
            measurements.append(server(r))
        info[name] = {
            "wall_s": describe(timings),
            "body_bytes": describe(sizes),
            "process_cpu_s": time.process_time() - cpu,
            "server": measurements,
        }
    return info, jid


def local():
    from fastapi.testclient import TestClient

    from backend.app import app
    from backend.auth import issue, transaction
    from backend.config import settings
    from backend.metrics import measurement

    assert settings.local
    owner, code = issue(1)

    def size():
        with transaction() as db:
            return db.execute("SELECT pg_database_size(current_database()) bytes").fetchone()["bytes"]

    initial = size()
    try:
        with measurement() as run, TestClient(app, base_url="https://127.0.0.1") as c:
            report, jid = probe(c, code, settings.origin)
        with transaction() as db:
            report["steps"] = db.execute(
                """SELECT attempt,cpu,elapsed,peak,downloaded FROM private.usage
                                     WHERE job=%s ORDER BY attempt""",
                (jid,),
            ).fetchall()
            report["result_bytes"] = db.execute(
                """SELECT octet_length(payload::text) bytes FROM private.results
                            JOIN private.jobs ON digest=result WHERE id=%s""",
                (jid,),
            ).fetchone()["bytes"]
            report["logical_db_input_bytes"] = db.execute(
                "SELECT octet_length(payload::text) bytes FROM private.sample"
            ).fetchone()["bytes"]
        report.update(measurement=run, db_size_delta=size() - initial, classification="MEASURED_LOCAL")
        return report
    finally:
        with transaction() as db:
            db.execute("DELETE FROM private.codes WHERE id=%s", (owner,))


if __name__ == "__main__":
    output = Path("D:/ValorantIntelligenceData/benchmarks")
    if "--preview" in sys.argv:
        from urllib.parse import urlsplit

        from scripts.preview import load_preview, protection

        load_preview()

        origin = os.environ["MATCH_PREVIEW_ORIGIN"]
        parsed = urlsplit(origin)
        if (
            parsed.scheme != "https"
            or not parsed.hostname.endswith(".vercel.app")
            or parsed.path
            or parsed.username
        ):
            raise ValueError("Use an isolated preview origin")
        with httpx.Client(
            base_url=origin, timeout=30, headers={"x-vercel-protection-bypass": protection()}
        ) as c:
            report, job_id = probe(c, os.environ["MATCH_PREVIEW_CODE"], origin)
            report.update(job_id=job_id, measured_at=time.time())
            for key in ("poll", "reference"):
                obs = report[key]
                obs["client_cpu_s"] = obs.pop("process_cpu_s")
                obs["server_cpu_ms"] = describe([x["process"] for x in obs["server"]])
                obs["server_wall_ms"] = describe([x["app"] for x in obs["server"]])
        report["classification"] = "MEASURED_PREVIEW"
        path = output / f"preview-{time.time_ns()}.json"
    else:
        report = local()
        path = output / "runtime.json"
    path.write_text(json.dumps(report))
    print(
        path.name,
        report["ack_s"],
        report["to_observed_s"],
        report["poll"]["wall_s"],
        report["reference"]["wall_s"],
    )
