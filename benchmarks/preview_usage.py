"""Read the footprint of the exact Preview job identified by the signed-off benchmark."""

import hashlib
import json
import sys
from pathlib import Path

from scripts.preview import ROOT, load_preview


def collect():
    load_preview(admin=True)
    from benchmarks.hosted import database, save

    hosted = json.loads(Path("docs/hosted.json").read_bytes())
    checksums = hosted["evidence_sha256"]
    (key,) = (k for k in checksums if k.startswith("preview-"))
    payload = (ROOT / "benchmarks" / key).read_bytes()
    assert hashlib.sha256(payload).hexdigest() == checksums[key]
    run = json.loads(payload)
    assert run["classification"] == "MEASURED_PREVIEW" and run["attempts"] == 2
    with database() as db, db.transaction():
        db.execute("SET TRANSACTION READ ONLY")
        stats = db.execute(
            """SELECT pg_column_size(j.*) AS job_bytes, pg_column_size(r.*) AS result_bytes,
               octet_length(s.payload::text) AS sample_json_bytes,
               octet_length(r.payload::text) AS result_json_bytes,
               extract(epoch from j.changed-j.created)::float8 AS completion_s,
               u.*
               FROM private.jobs j JOIN private.results r ON r.digest=j.result
               JOIN private.sample s ON s.revision=j.source_version
               CROSS JOIN LATERAL (
                  SELECT count(*) AS steps, sum(pg_column_size(m.*)) AS usage_bytes,
                    sum(elapsed) AS worker_wall_s, sum(cpu) AS worker_cpu_s,
                    max(elapsed) AS longest_step_s, max(peak) AS peak_bytes,
                    sum(downloaded) AS downloaded_bytes
                  FROM private.usage m WHERE m.job=j.id
               ) u
               WHERE j.id=%s AND j.state='COMPLETED' AND j.attempts=2""",
            (run["job_id"],),
        ).fetchone()
    assert stats and stats["steps"] == 2 and stats["worker_cpu_s"] > 0
    stats["evidence_sha256"] = checksums[key]
    stats["submit_cpu_ms_max"] = max(x["process"] for x in run["ack_measurements"])
    stats["submit_wall_ms_max"] = max(x["app"] for x in run["ack_measurements"])
    stats["polls_to_completion"] = run["polls_to_observed"]
    save("usage", stats)


if __name__ == "__main__":
    try:
        collect()
    except Exception as exc:  # noqa: BLE001 - avoid leaking connection information
        print("Preview evidence collection failed", type(exc).__name__, getattr(exc, "sqlstate", None))
        sys.exit(1)
