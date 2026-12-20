"""Local optional transport comparison. Never opens a hosted subscription or a publication."""

from statistics import median
from time import perf_counter, process_time, sleep
from uuid import uuid4

from fastapi.testclient import TestClient

from analytics.store import lock
from analytics.stream import pack, unpack
from backend.app import app
from backend.auth import issue, transaction
from backend.config import settings

REPORT = "notification-revision-7f"


def pull(client, cursor):
    # Each hint triggers an authenticated read. Never accept user IDs or job payloads from hints.
    r = client.get("jobs/updates", params={"since": cursor})
    if r.status_code == 401:
        raise PermissionError("Expired session")
    r.raise_for_status()
    return r.json(), len(r.content)


def check():
    if not settings.local:
        raise PermissionError("Workstation only")
    accounts = [issue(days=1, label="7F isolated transport check") for _ in range(2)]
    clients = []
    try:
        for _, code in accounts:
            c = TestClient(
                app, base_url="https://127.0.0.1/api/v1/", headers={"origin": settings.origin}
            )
            clients.append(c)
            try:
                pull(c, "0")
            except PermissionError:
                pass
            else:
                raise AssertionError("Anonymous update")
            assert c.post("auth/access-code", json={"code": code}).status_code == 200
        owner = accounts[0][0]
        a, b = clients
        cursor = pull(a, "0")[0]["since"]
        with transaction(owner) as db:
            job = db.execute(
                "INSERT INTO private.jobs(owner,request_key,source_version) VALUES(%s,%s,'test') RETURNING id",
                (owner, uuid4()),
            ).fetchone()["id"]
            db.execute("UPDATE private.jobs SET state='CANCELLED',changed=now() WHERE id=%s", (job,))

        # Local backend change hint vs timer. Both replay the identical unacknowledged revision.
        def probe(hold):
            t = perf_counter()
            if hold:
                sleep(hold)
            cpu = process_time()
            data, length = pull(a, cursor)
            return data, dict(
                elapsedMs=1000 * (perf_counter() - t), cpuMs=1000 * (process_time() - cpu), bytes=length
            )

        immediate, fast = probe(0)
        standard, slow = probe(5)
        assert standard == immediate and len(standard["notifications"]) == 1
        note = standard["notifications"][0]
        assert note["job"] == str(job) and standard["unread"] == 1
        assert not pull(b, "0")[0]["notifications"]
        cursor = standard["since"]
        latencies = []
        for _ in range(5):
            empty, metrics = probe(0)
            assert not empty["notifications"] and empty["since"] == cursor
            latencies.append(metrics["elapsedMs"])
        ack = {"ids": [note["id"]], "announce": True}
        for client, expected in ((b, []), (a, ack["ids"]), (a, [])):
            assert client.post("notifications/read", json=ack).json()["accepted"] == expected
        assert a.get("notifications").json()["notifications"][0]["announced"]
        with transaction() as db:
            db.execute("UPDATE private.codes SET revoked=true WHERE id=%s", (owner,))
        try:
            pull(a, cursor)
        except PermissionError:
            pass
        else:
            raise AssertionError("Revoked hint read")
        return dict(
            immediate=fast,
            timed=slow,
            emptyMedianMs=median(latencies),
            reconnect=True,
            revocation=True,
            duplicates=0,
            subscriptions=0,
            realtime=False,
            hostedCost=None,
        )
    finally:
        for c in clients:
            c.close()
        with transaction() as db:
            for owner, _ in accounts:
                db.execute("DELETE FROM private.codes WHERE id=%s", (owner,))


if __name__ == "__main__":
    path = settings.root / "benchmarks" / (REPORT + ".pack")
    with lock(path):
        if not path.exists():
            pack(path, check())
        print(unpack(path))
