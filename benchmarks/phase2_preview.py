"""Protected HTTP end-to-end probe for the approved reference projection."""

import os
import time
from uuid import uuid4

from benchmarks.hosted import client, save
from scripts.preview import load_preview


def login(c):
    r = c.post("/api/v1/auth/access-code", json={"code": os.environ["MATCH_PREVIEW_CODE"]})
    assert r.status_code == 200, r.status_code


def run():
    load_preview()
    from scripts.preview import ROOT

    with client() as admin:
        r = admin.post(
            "/api/v1/auth/admin",
            json={
                "password": (ROOT / "administrator-preview.private").read_text(encoding="ascii").strip()
            },
        )
        assert r.status_code == 200, r.status_code
        assert admin.get("/api/v1/admin/resources").json()["reserve"] == 4320
        assert admin.get("/api/v1/admin/integrations/status").status_code == 200
        assert admin.get("/api/v1/jobs/updates").status_code == 401
        assert admin.post("/api/v1/auth/logout", json={}).status_code == 200
        print("Protected administrator boundaries verified")
    with client() as c:
        login(c)
        assert c.get("/api/v1/admin/access-codes").status_code == 401
        q = {
            "teams": ["vct:LOUD", "vct:Team Vitality"],
            "n": 3,
            "modules": ["Results", "Round Outcomes"],
        }
        scope = c.post("/api/v1/scopes/resolve", json=q)
        assert scope.status_code == 200, scope.status_code
        sid = scope.json()["id"]
        data = {"scope_id": sid, "request_key": str(uuid4())}
        start = time.perf_counter()
        submit = c.post("/api/v1/jobs", json=data)
        assert submit.status_code == 202, submit.status_code
        ack = time.perf_counter() - start
        jid = submit.json()["id"]
    time.sleep(5)
    with client() as reader:
        login(reader)
        for _ in range(36):
            result = reader.get("/api/v1/jobs/" + jid)
            assert result.status_code == 200, result.status_code
            job = result.json()
            if job["state"] == "COMPLETED":
                break
            assert job["state"] in ("QUEUED", "PROCESSING", "WAITING_RETRY"), job["state"]
            time.sleep(4)
        assert job["state"] == "COMPLETED" and job["scope_id"] == sid and job["completed"] == 4
        rounds = sum(m["rounds"] for r in job["matches"] for m in r["result"]["maps"])
        assert rounds == 297
        stats = {
            "ack_s": round(ack, 4),
            "observed_s": round(time.perf_counter() - start, 4),
            "steps": job["completed"],
            "rounds": rounds,
            "bytes": len(result.content),
            "attempts": job["attempts"],
        }
        history = reader.get("/api/v1/notifications").json()
        assert any(n["job"] == jid for n in history["notifications"])
        feed = reader.get("/api/v1/jobs/updates").json()
        delta = reader.get("/api/v1/jobs/updates", params={"since": feed["since"]})
        assert delta.json()["notifications"] == [] and delta.json()["jobs"] == []
        stats["unchanged_bytes"] = len(delta.content)
        print(stats)
        save("phase2", stats)


if __name__ == "__main__":
    run()
