"""Measure a complete local scoped run without exporting any source rows."""

import time
import uuid

from backend import jobs
from backend.auth import issue, transaction
from backend.config import settings
from backend.metrics import measurement
from backend.scopes import Selection, resolve, vct_rows


def run(grid=False):
    assert settings.local
    owner, _ = issue()
    try:
        with transaction() as db:
            assert not db.execute(
                "SELECT 1 FROM private.jobs WHERE state IN ('QUEUED','WAITING_RETRY','PROCESSING')"
            ).fetchone()
        teams = ["Cloud9"] if grid else ["vct:" + name for name in vct_rows()[0]["names"]]
        with measurement() as metrics:
            scope = resolve(
                Selection(teams=teams, n=1 if grid else 3, modules=["Results", "Round Outcomes"]), owner
            )
            key = jobs.Submission(request_key=uuid.uuid4(), scope_id=scope["id"])
            start = time.perf_counter()
            row = jobs.submit(key, owner)
            ack = time.perf_counter() - start
            while jobs.execute():
                pass
            result = jobs.detail(row["id"], owner)
            assert result["state"] == "COMPLETED", result["state"]
        print(
            "GRID" if grid else "VCT",
            metrics,
            "ack",
            round(ack, 4),
            "steps",
            result["completed"],
            "rounds",
            sum(m["rounds"] for r in result["matches"] for m in r["result"]["maps"]),
        )
    finally:
        with transaction() as db:
            db.execute("DELETE FROM private.codes WHERE id=%s", (owner,))


if __name__ == "__main__":
    run()
    run(True)
