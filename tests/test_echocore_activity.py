"""EC-04 local, authenticated checks. Compare real VCT outputs in memory only."""

from backend import jobs
from backend.auth import transaction
from tests.test_advanced import selection
from tests.test_echocore_entry import issued, user


def test_committed_reader_and_transition_revisions():
    with issued() as (owner, code), issued() as (_, other):
        client = user(code)
        second = user(other)
        ticket = client.post("jobs", json=selection(client)).json()
        path = "jobs/" + ticket["id"]

        def latest():
            return next(
                j for j in client.get("jobs/updates").json()["jobs"] if j["id"] == ticket["id"]
            )

        def query():
            return "?revision=" + str(latest()["revision"])

        first = query()
        assert client.get(path + first).json()["completed"] == 0
        assert second.get(path + first).status_code == 404
        assert jobs.execute()
        assert client.get(path + first).status_code == 409
        assert client.post(path + "/cancel" + first).status_code == 409
        current = query()
        old = client.get(path).json()
        assert "revision" not in old
        detail = client.get(path + current).json()
        assert detail.pop("revision") == latest()["revision"]
        assert detail == old and detail["completed"] == 1
        saved = detail["matches"][0]
        assert saved["result"]["maps"][0]["rounds"] > 0
        assert second.post(path + "/cancel" + current).status_code == 404
        assert client.post(path + "/cancel" + current).json()["state"] == "CANCELLED"
        assert client.get(path + query()).json()["matches"][0] == saved
        assert client.post(path + "/retry" + current).status_code == 409
        assert client.post(path + "/retry" + query()).status_code == 200
        while jobs.execute():
            pass
        last = client.get(path + query()).json()
        assert last["state"] == "COMPLETED" and last["matches"][0] == saved
        assert client.get(path + "?revision=-1").status_code == 422
        cutoff = query()
        with transaction() as db:
            db.execute("DELETE FROM private.sessions WHERE owner=%s", (owner,))
        assert client.get(path + cutoff).status_code == 401
