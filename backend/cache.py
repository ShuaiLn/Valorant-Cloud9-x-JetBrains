"""Shared permitted results. Owner, job, session and quota data never enter the key or payload."""

from fastapi import APIRouter
from psycopg.types.json import Jsonb

from .auth import transaction
from .config import POLICY, settings
from .fusion import digest

router = APIRouter()
POLICY_VERSION = "vct-public-1"
AUDIENCE = "approved"
COMPONENT = "round-wins"
ALGORITHM = "vct-1"


def key(
    version,
    sid,
    component=COMPONENT,
    algorithm=ALGORITHM,
    game=None,
    filters=None,
    model=None,
    policy=POLICY_VERSION,
    audience=AUDIENCE,
):
    return digest(
        [version, str(sid), game, component, algorithm, filters or {}, model, policy, audience]
    )


def summary(item):
    return {
        "id": item["id"],
        "ms": item["ms"],
        "teams": item["teams"],
        "rounds": len(item["rounds"]),
        "wins": [sum(r[3] == i for r in item["rounds"]) for i in (0, 1)],
    }


def permitted():
    return all(POLICY["vct_summary"][1:5])


def lookup(db, version, sid):
    if not permitted():
        return None
    row = db.execute(
        """UPDATE private.analysis_cache_entries SET touched=now()
        WHERE key=%s AND version=%s AND audience=%s AND policy=%s AND expires>now()
        RETURNING payload,content_hash""",
        (key(version, sid), version, AUDIENCE, POLICY_VERSION),
    ).fetchone()
    if row and row["content_hash"] == digest(row["payload"]):
        return row["payload"]
    return None


def insert(db, version, payload):
    if not permitted():
        return False
    sid = payload["id"]
    token = key(version, sid)
    size = db.execute("SELECT pg_database_size(current_database()) AS n").fetchone()["n"]
    if not settings.local and size >= 400_000_000:
        return False
    db.execute(
        "DELETE FROM private.analysis_cache_entries WHERE expires<=now() OR policy<>%s",
        (POLICY_VERSION,),
    )
    if not settings.local and size >= 350_000_000:
        db.execute("""DELETE FROM private.analysis_cache_entries WHERE key IN
            (SELECT key FROM private.analysis_cache_entries ORDER BY touched LIMIT 50)""")
    db.execute(
        """INSERT INTO private.analysis_cache_entries
        (key,version,match_id,component,audience,policy,content_hash,payload,expires)
        VALUES(%s,%s,%s,%s,%s,%s,%s,%s,now()+interval '7 days')
        ON CONFLICT(key) DO UPDATE SET content_hash=excluded.content_hash,payload=excluded.payload,
        expires=excluded.expires,touched=now()""",
        (token, version, sid, COMPONENT, AUDIENCE, POLICY_VERSION, digest(payload), Jsonb(payload)),
    )
    db.execute(
        "INSERT INTO private.cache_dependencies VALUES (%s,%s) ON CONFLICT DO NOTHING", (token, version)
    )
    return True


def reference_batch(version, sample):
    rows = []
    reused = 0
    with transaction() as db:
        db.execute("SELECT pg_advisory_xact_lock(hashtextextended(%s,0))", (version,))
        for item in sample:
            hit = lookup(db, version, item["id"])
            if hit is None:
                hit = summary(item)
                insert(db, version, hit)
            else:
                reused += 1
            rows.append(hit)
    return {"matches": rows, "cache": {"reused": reused, "processed": len(rows) - reused}}


@router.get("/cache/status")
def status():
    with transaction() as db:
        shared = db.execute(
            """SELECT count(*) entries,coalesce(sum(pg_column_size(payload)),0) bytes
            FROM private.analysis_cache_entries WHERE expires>now() AND policy=%s""",
            (POLICY_VERSION,),
        ).fetchone()
    if settings.local:
        from analytics.components import occupancy

        return {"local": occupancy(), "shared": shared}
    return {"shared": shared}
