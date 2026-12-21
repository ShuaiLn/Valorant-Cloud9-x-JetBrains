from datetime import UTC, date, datetime
from uuid import uuid4

import psycopg
import pytest
from dotenv import dotenv_values

from psycopg.types.range import Range

from backend.team_catalog import project, roster_batch


def test_only_explicitly_public_batches_and_no_private_mapping_keys():
    facts = [dict(team="internal", field=k, value=v, namespace="public-roster-v1",
                  valid=Range(date(2026, 2, 1), date(2026, 2, 2)),
                  expires_at=datetime(2026, 12, 25, tzinfo=UTC))
             for k, v in [("binding",'["a","b","c","d","e"]'), ("name","Example"),
                          ("alias","Earlier"), ("region","East")]]
    row, = roster_batch(facts)
    assert row["aliases"] == ["Earlier"] and row["day"] == "2026-02-01"
    assert "internal" not in str(row)
    assert not roster_batch([dict(f, namespace="private") for f in facts])
    assert not roster_batch([*facts, dict(facts[1], value="Other")])


def test_dated_search_identity_does_not_join_sources():
    day = date(2026, 12, 21)
    rows = [{"id": "a", "source": source, "name": "Current"} for source in ("public", "device")]
    base = dict(team="one", namespace="public", valid=Range(None, day))
    facts = [dict(base, field=k, value=v) for k, v in (
        ("binding", "a"), ("name", "Former"), ("alias", "Old"), ("region", "East")
    )]
    assert project(rows, facts, day) == rows
    historical = day.replace(day=20)
    one, two = project(rows, facts, historical)
    assert one == dict(rows[0], name="Former", aliases=["Current", "Old"], region="East")
    assert two == rows[1]
    assert project(rows, facts + [dict(facts[0], team="two")], historical) == rows
    assert "region" not in project(rows, facts + [dict(facts[-1], value="West")], historical)[0]


def test_local_publication_and_withdrawal():
    """Exercise real RLS and trigger behavior in a transaction that cannot commit."""
    from scripts.local import CONF
    from scripts.catalog_reference import publish

    with psycopg.connect(dotenv_values(CONF, interpolate=False)["DIRECT_DATABASE_URL"]) as db:
        assert db.info.dbname == "match_room" and db.info.host in {"localhost", "127.0.0.1"}
        with db.transaction(force_rollback=True):
            publish(db)
            assert publish(db) == ("unchanged", 24)
            active = db.execute("SELECT revision FROM private.catalog_active").fetchone()[0]
            with db.transaction(force_rollback=True):
                db.execute("""UPDATE private.sample SET payload =
                              jsonb_set(payload, '{0,teams,0}', '"Synthetic correction"')""")
                assert publish(db)[0] == "indexed"
                assert publish(db)[0] == "unchanged"
                delta, predecessor, journal = db.execute(
                    """SELECT revision,predecessor,checkpoint FROM private.catalog_active
                       JOIN private.catalog_release USING (revision)"""
                ).fetchone()
                assert delta != active and predecessor == active and journal["new"] == 1
                assert db.execute(
                    """SELECT count(*) FROM private.catalog_fact a JOIN private.catalog_fact b
                       USING (team,field,value,valid,expires_at,checked_at)
                       WHERE a.revision=%s AND b.revision=%s""", (active,delta)
                ).fetchone()[0] == journal["retained"] * 2
                db.execute("UPDATE private.catalog_active SET revision=%s", (active,))
                assert db.execute("SELECT revision FROM private.catalog_active").fetchone()[0] == active
            candidate = uuid4()
            db.execute(
                """INSERT INTO private.catalog_release(revision,predecessor,input_digest,importer,policy_version)
                   VALUES (%s,%s,repeat('0',64),'test','test')""", (candidate,active)
            )
            with pytest.raises(psycopg.errors.RaiseException), db.transaction():
                db.execute("UPDATE private.catalog_active SET revision=%s", (candidate,))
            assert db.execute("SELECT revision FROM private.catalog_active").fetchone()[0] == active
            db.execute("SET LOCAL ROLE match_app")
            assert db.execute("SELECT revision FROM private.catalog_fact").fetchone() is None
            db.execute("SELECT set_config('match.owner',%s,true)", (str(uuid4()),))
            assert db.execute("SELECT count(revision) FROM private.catalog_fact").fetchone()[0] == 48
            with pytest.raises(psycopg.errors.InsufficientPrivilege), db.transaction():
                db.execute("SELECT evidence FROM private.catalog_fact")
            with pytest.raises(psycopg.errors.InsufficientPrivilege), db.transaction():
                db.execute("UPDATE private.catalog_active SET revision=%s", (candidate,))
            db.execute("RESET ROLE")
            with db.transaction(force_rollback=True):
                db.execute("""INSERT INTO private.catalog_asset
                  SELECT revision,team,'neutral',active,repeat('a',64),
                    'teams/'||team||'/'||revision||'/neutral/'||repeat('a',64)||'.png',
                    'image/png',8,8,80,
                    '{"origin":"fixture","attribution":"not-required","license":"fixture",
                      "audience":"signed-in","uses":["display"]}'::jsonb,
                    now()+interval '1 hour',NULL,true
                  FROM private.catalog_team WHERE revision=%s LIMIT 1""",(active,))
                db.execute("SET LOCAL ROLE match_app")
                assert db.execute("SELECT count(digest) FROM private.catalog_asset").fetchone()[0] == 1
                with pytest.raises(psycopg.errors.InsufficientPrivilege), db.transaction():
                    db.execute("SELECT rights,object_path FROM private.catalog_asset")
                db.execute("RESET ROLE")
                db.execute("UPDATE private.catalog_asset SET withdrawn_at=now()")
                db.execute("SET LOCAL ROLE match_app")
                assert db.execute("SELECT count(digest) FROM private.catalog_asset").fetchone()[0] == 0
                db.execute("RESET ROLE")
            db.execute("UPDATE private.catalog_fact SET withdrawn_at=now() WHERE field='name'")
            db.execute("""UPDATE private.catalog_fact SET checked_at=now()-interval '1 day',
                        expires_at=now() WHERE field='binding'""")
            db.execute("SET LOCAL ROLE match_app")
            assert db.execute("SELECT revision FROM private.catalog_fact").fetchone() is None


def test_session_bound_image_rechecks_release_and_hash(monkeypatch):
    from contextlib import contextmanager
    from hashlib import sha256
    import httpx
    from backend import team_catalog
    from backend.auth import selection_session

    valid = b"fixture"
    day = datetime.now(UTC).date()
    owner = uuid4()
    row = dict(team=uuid4(),revision=uuid4(),width=8,height=8,media_type="image/png",
               digest=sha256(valid).hexdigest(),bytes=len(valid),expires_at=datetime(2030,1,1,tzinfo=UTC))
    rows = [row]
    monkeypatch.setattr(team_catalog, "published_assets", lambda *_: rows)
    monkeypatch.setenv("CATALOG_STORAGE_READER","test")
    monkeypatch.setenv("SUPABASE_PUBLISHABLE_KEY","test")
    payload = valid
    withdraw = False

    @contextmanager
    def stream(method,url,**options):
        assert method=="GET" and not options["follow_redirects"]
        assert url.endswith(row["digest"]+".png")
        if withdraw:
            rows.clear()
        yield httpx.Response(200,headers={"content-type":"image/png"},stream=httpx.ByteStream(payload))

    monkeypatch.setattr(httpx,"stream",stream)
    token=selection_session.set("fixture")
    try:
        path=team_catalog.mark(row,day,owner)[1]["path"]
        assert str(row["team"]) not in path
        handle=path.split("/")[-1]
        assert not team_catalog.asset_bytes(uuid4(),handle)
        assert team_catalog.asset_bytes(owner,handle)==(valid,"image/png")
        payload=b"changed"
        assert not team_catalog.asset_bytes(owner,handle)
        payload=valid
        withdraw=True
        assert not team_catalog.asset_bytes(owner,handle)
    finally:
        selection_session.reset(token)
