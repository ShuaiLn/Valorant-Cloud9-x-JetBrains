"""Observe a separately authorized alias restoration. This script cannot deploy or move an alias."""

import time
from uuid import uuid4

from benchmarks.phase8_preview import (
    REQUEST,
    ROOT,
    browser,
    call,
    client,
    fingerprint,
    preflight,
    save,
    visitors,
)


def observe():
    preflight()
    with client() as admin:
        call(
            admin,
            "/auth/admin",
            {"password": (ROOT / "administrator-preview.private").read_text().strip()},
        )
        try:
            assert call(admin, "/admin/resources")["environment"] == "Preview"
            assert not call(admin, "/admin/ai/settings")["enabled"]
            with visitors(admin, 2) as users:
                c, other = (u[0] for u in users)
                request = dict(REQUEST, n=3, modules=["Results", "Round Outcomes"])
                scope = call(c, "/scopes/resolve", request)["id"]
                overview = "/analysis/" + scope + "/overview"
                digest = fingerprint(call(c, overview))
                job = call(c, "/jobs", {"request_key": str(uuid4()), "scope_id": scope}, 202)
                path = "/jobs/" + job["id"]
                for delay in (2, 4, 8, 15, 20, 30):
                    time.sleep(delay)
                    before = call(c, path)
                    if before["state"] not in ("QUEUED", "PROCESSING", "WAITING_RETRY"):
                        break
                assert before["state"] in ("COMPLETED", "PARTIALLY_COMPLETED") and before["completed"]
                assert other.get("/api/v1" + path).status_code == 404
                cards = call(c, "/models/all/validation")
                assert len(cards) == 47 and not any(row["prediction"] for row in cards)
                print(
                    "Committed",
                    before["state"],
                    before["completed"],
                    "steps. Restoration window 60s",
                    flush=True,
                )
                time.sleep(60)
                assert call(admin, "/admin/resources")["environment"] == "Preview"
                assert not call(admin, "/admin/ai/settings")["enabled"]
                assert call(c, path) == before and fingerprint(call(c, overview)) == digest
                assert call(c, "/models/all/validation") == cards
                assert other.get("/api/v1" + path).status_code == 404
                assert c.get("/api/v1/admin/resources").status_code == 401
                print("Job, session, scope, model registry and isolation preserved", flush=True)
                assert browser(users[1:], ["integration"])
            save(
                "phase8-rollback",
                {
                    "revoked": True,
                    "steps": before["completed"],
                    "state": before["state"],
                    "cards": len(cards),
                    "identical": True,
                    "returning": True,
                    "generation": False,
                },
            )
        finally:
            call(admin, "/auth/logout", {})


if __name__ == "__main__":
    observe()
