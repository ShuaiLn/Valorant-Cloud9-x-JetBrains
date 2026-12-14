"""Compare service display data with a separately authenticated protected Preview."""

import json
import os
import subprocess
import sys
import time
from datetime import UTC, datetime

from scripts.preview import ROOT, load_preview


def selection(names):
    return {"teams": ["vct:" + x for x in names], "modules": ["Results", "Verified VOD Index"], "n": 3}


def fingerprint(data):
    from backend.fusion import digest

    for team in data["teams"].values():
        for details in team["modules"].values():
            details.pop("used")
    return digest(data["teams"])


def local():
    from backend.auth import issue, transaction
    from backend.scopes import Selection, resolve, vct_rows

    owner, _ = issue()
    try:
        return fingerprint(resolve(Selection(**selection(vct_rows()[0]["names"])), owner))
    finally:
        with transaction() as db:
            db.execute("DELETE FROM private.codes WHERE id=%s", (owner,))


def compare():
    load_preview()
    from backend.scopes import vct_rows
    from benchmarks.hosted import client

    reference = subprocess.check_output(
        [sys.executable, "-B", "-m", "benchmarks.scope_preview", "local"],
        env={
            k: v
            for k, v in os.environ.items()
            if k
            not in (
                "APP_ENV",
                "APP_BASE_URL",
                "DATABASE_URL",
                "SESSION_SECRET",
                "ACCESS_CODE_PEPPER",
                "DISPATCH_SIGNING_SECRET",
                "VERCEL_ENV",
                "GRID_DISABLED",
                "MATCH_PREVIEW_ORIGIN",
                "MATCH_PREVIEW_CODE",
            )
        },
        text=True,
    ).strip()
    q = selection(vct_rows()[0]["names"])
    with client() as c:
        path = "/api/v1/scopes"
        assert c.post(path + "/resolve", json=q).status_code == 401
        assert (
            c.post(
                "/api/v1/auth/access-code", json={"code": os.environ["MATCH_PREVIEW_CODE"]}
            ).status_code
            == 200
        )
        teams = c.get(path + "/teams")
        assert teams.status_code == 200 and teams.json()["teams"]
        start = time.monotonic()
        response = c.post(path + "/resolve", json=q)
        elapsed = time.monotonic() - start
        assert response.status_code == 200, response.status_code
        data = response.json()
        assert c.get(path + "/" + data["id"]).json() == data
        first = data["teams"][q["teams"][0]]["modules"]["Results"]["selected"][0]
        assert first["historical"] and first["coverage"]["synchronization"] == "Synchronized"
        assert c.get(first["result"]).status_code == 200 and c.get(first["evidence"]).status_code == 200
        assert c.get("/api/v1/matches/" + first["id"] + "/coverage").json() == first["coverage"]
        assert c.post("/api/v1/auth/logout").status_code == 200
        assert c.get(path + "/" + data["id"]).status_code == 401
        assert fingerprint(data) == reference
        record = {
            "utc": datetime.now(UTC).isoformat(),
            "paired": True,
            "teams": len(data["teams"]),
            "modules": len(q["modules"]),
            "response_bytes": len(response.content),
            "wall_s": round(elapsed, 5),
            "timing": response.headers.get("server-timing"),
            "region": response.headers["x-vercel-id"].split("::")[:2],
        }
        with (ROOT / "benchmarks" / "scope-preview.jsonl").open("a", encoding="utf8") as out:
            out.write(json.dumps(record) + "\n")
        print(record)


if __name__ == "__main__":
    if sys.argv[1:] == ["local"]:
        print(local())
    else:
        compare()
