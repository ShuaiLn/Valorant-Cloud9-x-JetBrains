"""C2. Index only already-permitted, dated labels inside each VCT sample store.

Never use one database as the input for another. A reference label is not
proof of roster continuity, organization, logo rights or competitive region.
"""

import argparse
import hashlib
import json
import os
from datetime import UTC, datetime, timedelta
from uuid import uuid4

import psycopg
from dotenv import dotenv_values
from psycopg.types.json import Jsonb

from scripts.local import CONF
from scripts.preview import load_preview


def publish(db):
    db.execute("SET LOCAL lock_timeout='4s'")
    db.execute("SET LOCAL statement_timeout='12s'")
    db.execute("SELECT pg_advisory_xact_lock(4300)")
    if db.execute("SELECT max(version) FROM private.migrations").fetchone() not in ((18,), (19,), (20,)):
        raise ValueError("Unexpected inventory")
    version, sample = db.execute("SELECT revision,payload FROM private.sample FOR SHARE").fetchone()
    if len(sample) != 12 or len({m["id"] for m in sample}) != 12:
        raise ValueError("Unexpected sample")
    labels = set()
    for match in sample:
        day = datetime.fromtimestamp(match["ms"] / 1000, UTC).date()
        if len(match["teams"]) != 2 or len(set(match["teams"])) != 2:
            raise ValueError("Participant order unavailable")
        for label in match["teams"]:
            if not isinstance(label, str) or not label.strip() or len(label) > 240:
                raise ValueError("Invalid label")
            labels.add((label, day))
    manifest = json.dumps(sorted(labels), default=str).encode()
    digest = hashlib.sha256(version.encode() + manifest).hexdigest()
    active = db.execute("SELECT revision FROM private.catalog_active FOR UPDATE").fetchone()
    prior = {}
    if active:
        row = db.execute(
            """SELECT input_digest FROM private.catalog_release WHERE revision=%s
               AND audited_at IS NOT NULL AND importer='sample-1'
               AND policy_version='reference-display-1'""", active
        ).fetchone()
        if row is None:
            raise ValueError("Different release owner")
        if row[0] == digest:
            return "unchanged", len(labels)
        # Never replace richer evidence, an asset release or a withdrawal
        # with a lower-confidence sample-only import.
        if db.execute(
            """SELECT EXISTS (SELECT FROM private.catalog_asset WHERE revision=%s)
               OR EXISTS (SELECT FROM private.catalog_fact WHERE revision=%s AND
                (withdrawn_at IS NOT NULL OR NOT display_allowed OR
                 field NOT IN ('name','binding') OR namespace <> 'VCT Reference'
                 OR evidence->>'source' IS DISTINCT FROM 'private.sample'))""", active * 2
        ).fetchone()[0]:
            raise ValueError("Protected evidence needs review")
        prior = {(label, day): team for label, day, team in db.execute(
            """SELECT value,lower(valid),team FROM private.catalog_fact
               WHERE revision=%s AND field='name'""", active
        )}
    revision = uuid4()
    added = labels - prior.keys()
    removed = prior.keys() - labels
    journal = {"requests": 0, "uploads": 0, "labels": len(labels), "pages": 1,
               "new": len(added), "removed": len(removed), "retained": len(labels)-len(added)}
    db.execute(
        """INSERT INTO private.catalog_release(revision,input_digest,importer,policy_version,checkpoint,predecessor)
           VALUES (%s,%s,'sample-1','reference-display-1',%s,%s)""",
        (revision, digest, Jsonb(journal), active[0] if active else None),
    )
    if prior:
        unchanged = [prior[key] for key in sorted(labels & prior.keys())]
        db.execute(
            """INSERT INTO private.catalog_team
               SELECT %s,team,organization,roster_class,circuit,active FROM private.catalog_team
               WHERE revision=%s AND team=ANY(%s::uuid[])""", (revision,active[0],unchanged)
        )
        db.execute(
            """INSERT INTO private.catalog_fact
               SELECT %s,team,field,namespace,value,valid,confidence,evidence,checked_at,
                      expires_at,withdrawn_at,display_allowed FROM private.catalog_fact
               WHERE revision=%s AND team=ANY(%s::uuid[])""", (revision,active[0],unchanged)
        )
    # Scope each provisional record to one UTC observation day. Do not join
    # matching strings across days, rosters or providers.
    for name, day in sorted(added):
        team = uuid4()
        db.execute(
            """INSERT INTO private.catalog_team VALUES
               (%s,%s,'Unresolved','Unresolved','Unresolved',daterange(%s,%s))""",
            (revision, team, day, day + timedelta(days=1)),
        )
        evidence = Jsonb({"source": "private.sample", "digest": digest, "observed": str(day),
                          "review": "Exact source label only", "uses": ["display"]})
        db.execute(
            """INSERT INTO private.catalog_fact
               (revision,team,field,namespace,value,valid,confidence,evidence,checked_at,
                expires_at,display_allowed)
               SELECT revision,team,field,'VCT Reference',label,active,'verified',%s,
                      now(),now()+interval '7 days',true
               FROM private.catalog_team CROSS JOIN
                 (VALUES ('binding',%s::text),('name',%s::text)) f(field,label)
               WHERE revision=%s AND team=%s""",
            (evidence, "vct:" + name, name, revision, team),
        )
    actual = db.execute(
        """SELECT n.value, lower(n.valid) FROM private.catalog_fact n JOIN private.catalog_fact b
           USING (revision,team,valid) WHERE n.revision=%s AND n.field='name'
           AND b.field='binding' AND b.value='vct:'||n.value""", (revision,)
    ).fetchall()
    if sorted(actual) != sorted(labels):
        raise ValueError("Incomplete reference index")
    db.execute(
        "UPDATE private.catalog_release SET audited_at=now(),manifest_digest=%s WHERE revision=%s",
        (hashlib.sha256(manifest).hexdigest(), revision),
    )
    db.execute("""INSERT INTO private.catalog_active(revision) VALUES (%s)
                  ON CONFLICT(singleton) DO UPDATE SET revision=EXCLUDED.revision""", (revision,))
    return "indexed", len(labels)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--shared", action="store_true")
    parser.add_argument("--apply", action="store_true")
    args = parser.parse_args()
    if args.shared:
        load_preview(admin=True)
        url = os.environ["DIRECT_DATABASE_URL"]
    else:
        url = dotenv_values(CONF, interpolate=False)["DIRECT_DATABASE_URL"]
    from backend.cache import permitted

    if not permitted():
        raise PermissionError()
    with psycopg.connect(url, connect_timeout=8) as db:
        if not args.shared and db.info.dbname != "match_room":
            raise ValueError("Wrong local database")
        result = publish(db)
        if not args.apply:
            db.rollback()
    print("Committed" if args.apply else "Rolled back", *result)


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print("Stopped", type(error).__name__, getattr(error, "sqlstate", None))
        raise SystemExit(1) from None
