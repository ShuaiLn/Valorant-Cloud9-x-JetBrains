"""Local-only Phase 6 contracts. No external provider, metadata or event acquisition."""

import json
import re
import zlib
from datetime import UTC, datetime
from uuid import UUID, uuid4

import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient

from backend import ai, jobs, printing, reports
from backend.app import app
from backend.auth import issue, transaction
from backend.config import settings
from backend.scopes import Selection, resolve

PREFIX = "/api/v1"


def test_deployment_discovery_scope(monkeypatch):
    from contextlib import nullcontext

    monkeypatch.setenv("OPENAI_API_KEY", "configured-test-value")
    monkeypatch.setenv("VERCEL_ENV", "preview")
    monkeypatch.setenv("VERCEL_DEPLOYMENT_ID", "fixture-A")
    calls = []

    def model_list(path, key):
        assert path == "models" and key == "configured-test-value"
        calls.append(path)
        return {"data": [{"id": ai.MODEL}]}

    class Rollback(Exception):
        pass

    with pytest.raises(Rollback), transaction() as db:
        monkeypatch.setattr(ai, "transaction", lambda: nullcontext(db))
        monkeypatch.setattr(ai, "provider", model_list)
        assert ai.discover()["connection"] == "Connected"
        assert ai.discover()["connection"] == "Connected" and len(calls) == 1
        assert ai.disable()["connection"] == "Connected"
        monkeypatch.setenv("VERCEL_DEPLOYMENT_ID", "fixture-B")
        assert ai.settings()["connection"] == "Unchecked" and not ai.settings()["models"]
        assert ai.discover()["connection"] == "Connected" and len(calls) == 2
        raise Rollback


@pytest.mark.parametrize(
    ("status", "code", "message", "category"),
    [
        (401, "invalid_api_key", "Incorrect API key provided", "invalid_api_key"),
        (401, None, "Your IP is not authorized", "ip_not_allowed"),
        (403, None, "Missing scopes: api.model.read", "missing_scopes"),
        (
            403,
            "unsupported_country_region_territory",
            "Country not supported",
            "unsupported_country_region_territory",
        ),
        (403, "unexpected private field", "unknown", "provider_error"),
        (429, "insufficient_quota", "quota", "insufficient_quota"),
    ],
)
def test_discovery_redaction(monkeypatch, status, code, message, category):
    from contextlib import nullcontext

    import httpx

    key = "private-test-value"

    def answer(req):
        assert req.method == "GET" and req.url.path == "/v1/models"
        return httpx.Response(status, json={"error": {"code": code, "message": message + " " + key}})

    client = httpx.Client

    class Rollback(Exception):
        pass

    with pytest.raises(Rollback), transaction() as db:
        db.execute("UPDATE private.ai_settings SET checked=NULL")
        monkeypatch.setattr(ai, "transaction", lambda: nullcontext(db))
        monkeypatch.setenv("OPENAI_API_KEY", key)
        monkeypatch.setattr(
            httpx, "Client", lambda **kw: client(transport=httpx.MockTransport(answer), **kw)
        )
        result = ai.discover()
        assert result["discovery"] == {"httpStatus": status, "category": category, "modelListed": None}
        assert key not in str(result) and "unexpected private field" not in str(result)
        assert "discovery" not in ai.discover()
        raise Rollback


@pytest.fixture
def session(monkeypatch):
    assert settings.local
    monkeypatch.setattr(ai, "provider", lambda *a: pytest.fail("Unexpected network"))
    monkeypatch.setattr(jobs, "dispatch", lambda: None)
    owner, code = issue(label="Phase six targeted test")
    try:
        c = TestClient(app, base_url="https://127.0.0.1", headers={"Origin": settings.origin})
        assert c.post(PREFIX + "/auth/access-code", json={"code": code}).status_code == 200
        scope = resolve(
            Selection(teams=["vct:LOUD", "vct:Team Vitality"], modules=["Results"], n=5), owner
        )
        yield c, owner, scope
    finally:
        with transaction() as db:
            db.execute("DELETE FROM private.codes WHERE id=%s", (owner,))


def assemble(session, practice=True):
    c, _, scope = session
    response = c.post(
        PREFIX + "/reports/assemble",
        json={"scopeId": scope["id"], "kind": "counter", "practice": practice},
    )
    assert response.status_code == 200, response.text[:90]
    return response.json()


def test_real_assembly(session, monkeypatch):
    c, _, scope = session
    first = assemble(session)
    r = assemble(session)
    assert r["cached"] and r["id"] == first["id"] and r["brief"]
    assert c.get(PREFIX + "/reports/" + r["id"] + "/briefing").json()["sections"] == [
        next(s for s in r["sections"] if s["id"] == key) for key in r["brief"]
    ]
    s = next(item for item in r["sections"] if item["side"] == "General")
    assert all(
        sum(row["total"] for row in s["breakdown"].values()) == s["values"]["total"]
        for s in r["sections"]
        if s["category"] == "Observed"
    )
    assert c.get(PREFIX + "/reports/recent").json()[0]["scope"] == scope["id"]
    from backend.scopes import sample

    source, _ = sample()
    ids = {m["id"] for m in scope["teams"]["vct:LOUD"]["modules"]["Results"]["selected"]}
    rounds = [
        row[3] == m["teams"].index("LOUD")
        for m in source["payload"]
        if "vct-" + m["id"] in ids
        for row in m["rounds"]
        if row[1] == s["map"]
    ]
    assert (
        s["side"] == "General"
        and s["values"]["wins"] == sum(rounds)
        and s["values"]["total"] == len(rounds)
    )
    with pytest.raises(HTTPException):
        reports.saved(UUID(r["id"]), uuid4())
    assert (
        c.post(
            PREFIX + "/reports/assemble", json={"scopeId": scope["id"], "evidenceIds": ["foreign"]}
        ).status_code
        == 422
    )
    for path in ("/reports/generate", "/deaths/private/explain"):
        assert (
            c.post(
                PREFIX + path, json={"versionId": r["id"], "revision": r["revision"], "confirm": True}
            ).status_code
            == 403
        )
    assert c.get(PREFIX + "/admin/ai/settings").status_code == 401
    assert c.post(PREFIX + "/admin/ai/disable", json={}).status_code == 401
    assert c.get(PREFIX + "/reports?scopeId=" + scope["id"]).json()[0]["id"] == r["id"]
    monkeypatch.setattr(reports.cache, "permitted", lambda: False)
    assert c.get(PREFIX + "/reports/" + r["id"]).status_code == 403


def test_concurrent_reservation_guard(monkeypatch):
    """Two independent app connections must serialize the admission decision."""
    from concurrent.futures import ThreadPoolExecutor
    from threading import Event

    from psycopg.errors import LockNotAvailable

    assert settings.local
    approved(monkeypatch)
    owner, version = uuid4(), uuid4()
    ready = Event()

    def competing():
        with pytest.raises(LockNotAvailable), transaction() as db:
            db.execute("SET LOCAL lock_timeout='300ms'")
            ready.set()
            ai.reserve(db, owner, version, uuid4(), {}, 1)

    class Rollback(Exception):
        pass

    with ThreadPoolExecutor(max_workers=1) as pool, pytest.raises(Rollback), transaction() as db:
        job = uuid4()
        assert ai.reserve(db, owner, version, job, {}, 1) is None
        second = pool.submit(competing)
        assert ready.wait(5)
        second.result(timeout=6)
        assert ai.reserve(db, owner, version, uuid4(), {}, 1)["job"] == job
        assert (
            db.execute("SELECT count(*) n FROM private.ai_requests WHERE owner=%s", (owner,)).fetchone()[
                "n"
            ]
            == 1
        )
        raise Rollback


def test_projection(session, monkeypatch):
    c, _, _ = session
    empty = assemble(session, False)
    r = assemble(session)

    def page(x):
        return PREFIX + "/reports/" + x["id"] + "/print?version=" + x["id"]

    assert c.get(page(empty)).status_code == 403
    data = c.get(page(r))
    assert data.status_code == 200 and "no-store" in data.headers["cache-control"]
    assert "LOUD" not in data.text and "http" not in data.text and "Discussion" not in data.text
    assert "Practice" in data.text and "VCT" not in data.text
    monkeypatch.setenv("COACH_PDF_DISABLED", "1")
    assert (
        c.post(
            PREFIX + "/reports/" + r["id"] + "/exports",
            json={"versionId": r["id"], "sectionIds": r["printable"]},
        ).status_code
        == 503
    )
    assert c.get(page(r)).status_code == 200
    monkeypatch.setattr(printing, "CAP", 1)
    assert c.get(page(r)).status_code == 413


@pytest.mark.parametrize("paper", ["A4", "Letter"])
def test_document(session, paper, monkeypatch):
    c, owner, _ = session
    r = assemble(session)
    url = PREFIX + "/reports/" + r["id"] + "/exports"
    with transaction() as db:
        assert not db.execute(
            "SELECT 1 FROM private.jobs WHERE state IN ('QUEUED','PROCESSING','WAITING_RETRY','PAUSED_BUDGET') LIMIT 1"
        ).fetchone()

    def prepare():
        resp = c.post(
            url,
            json={"versionId": r["id"], "sectionIds": [s["id"] for s in r["sections"]], "paper": paper},
        )
        assert resp.status_code == 202
        result = resp.json()
        assert result["omissions"] == len(r["sections"]) - 3
        assert jobs.execute()
        assert c.get(PREFIX + "/jobs/" + result["job"]).json()["state"] == "COMPLETED"
        return PREFIX + "/exports/" + result["id"]

    path = prepare()
    response = c.get(path)
    assert response.status_code == 200 and response.content.startswith(b"%PDF-")
    assert c.get(path).status_code == 404
    streams = re.findall(rb"stream\n(.*?)\nendstream", response.content, re.DOTALL)
    content = b"".join(zlib.decompress(s) for s in streams)
    assert (
        b"(Practice / Attack)" in content
        and b"(Practice / Defense)" in content
        and b"LOUD" not in content
    )
    assert b"/StructTreeRoot" in response.content and b"/FontFile2" in response.content
    path = prepare()
    if paper == "A4":
        monkeypatch.setattr(reports, "granted", lambda *a: False)
        assert c.get(path).status_code == 403
    else:
        with transaction(owner) as db:
            db.execute("UPDATE private.export_receipts SET expires=now() WHERE owner=%s", (owner,))
        assert c.get(path).status_code == 404


def test_structured(session, monkeypatch):
    r = assemble(session)
    with pytest.raises(HTTPException):
        reports.package(r, ai.Policy())
    monkeypatch.setattr(reports, "granted", lambda s, p: s["source"] == "VCT Reference")
    payload = reports.package(r, ai.Policy())
    assert "LOUD" not in payload["input"] and not payload["store"]
    k = r["sections"][0]["id"]

    def check(choice):
        return reports.validate_choices(
            {
                "status": "completed",
                "model": ai.MODEL,
                "output": [
                    {
                        "type": "message",
                        "content": [{"type": "output_text", "text": json.dumps({"claims": [choice]})}],
                    }
                ],
            },
            payload,
        )

    assert check({"id": k, "action": "alternative"}) == {k: "alternative"}
    for claim in [
        {"id": k, "action": "win 90%"},
        {"id": k, "action": "<script>"},
        {"id": "unknown", "action": "review"},
        {"id": k, "action": "review", "number": 1},
    ]:
        with pytest.raises(ValueError):
            check(claim)


def approved(monkeypatch):
    terms = ai.Pricing(
        version="test",
        model=ai.MODEL,
        expires=4102444800,
        context=20000,
        input=100,
        cached=20,
        output=500,
        globalMicros=10000,
        codeMicros=5000,
        reviewedDataControls=True,
    )
    fake = {
        "revision": 1,
        "policy": {"enabled": True, "globalMicros": 10000, "codeMicros": 5000},
        "models": [ai.MODEL],
        "checked": datetime.now(UTC),
        "connection": "Connected",
    }
    original = ai.settings_row

    def scoped(db, lock=False):
        original(db, lock)
        return fake

    monkeypatch.setattr(ai, "settings_row", scoped)
    monkeypatch.setattr(ai, "authorization", lambda: terms)
    monkeypatch.setenv("OPENAI_API_KEY", "fixture")
    return fake


def test_ledger(monkeypatch):
    assert settings.local
    fake = approved(monkeypatch)

    class Rollback(Exception):
        pass

    with pytest.raises(Rollback), transaction() as db:
        owner, version, job = uuid4(), uuid4(), uuid4()
        assert ai.reserve(db, owner, version, job, {}, 1) is None
        assert ai.reserve(db, owner, version, uuid4(), {}, 1)["job"] == job
        with pytest.raises(HTTPException) as e:
            ai.reserve(db, owner, uuid4(), uuid4(), {}, 1)
        assert e.value.status_code == 429
        row = db.execute(
            "SELECT a.*,r.maximum,r.pricing FROM private.ai_requests a JOIN private.ai_reservations r ON a.id=r.request WHERE job=%s",
            (job,),
        ).fetchone()
        assert not ai.reconcile(db, row, None, False)
        with pytest.raises(HTTPException):
            ai.reserve(db, owner, version, uuid4(), {}, 1)
        assert any(r["unresolved"] and r["held"] for r in ai.totals(db) if r["owner"] == owner)
        assert ai.reconcile(
            db,
            row,
            {
                "usage": {
                    "input_tokens": 20,
                    "output_tokens": 2,
                    "input_tokens_details": {"cached_tokens": 10},
                }
            },
            True,
        )
        assert next(r for r in ai.totals(db) if r["owner"] == owner)["spent"] == 2200
        fake["policy"]["daily"] = 1
        with pytest.raises(HTTPException):
            ai.reserve(db, owner, uuid4(), uuid4(), {}, 1)
        fake["policy"]["enabled"] = False
        with pytest.raises(HTTPException):
            ai.reserve(db, owner, uuid4(), uuid4(), {}, 1)
        raise Rollback


def test_connection_and_closed_defaults(monkeypatch):
    assert settings.local
    monkeypatch.delenv("OPENAI_API_KEY", raising=False)
    assert not ai.discover()["available"]
    with pytest.raises(HTTPException):
        ai.change(ai.Edit(revision=ai.settings()["revision"], model="gpt-unsupported"))
    assert not ai.settings()["enabled"]
    monkeypatch.setenv("COACH_AI_APPROVAL", '{"expires":1}')
    assert ai.authorization() is None


def test_cumulative_and_uncertain_costs(monkeypatch):
    fake = approved(monkeypatch)
    owner = uuid4()
    terms = ai.authorization()
    terms.version = str(uuid4())
    terms.owner = str(owner)
    terms.inputLimit = 4096
    terms.totalMicros = 1410

    class Rollback(Exception):
        pass

    with pytest.raises(Rollback), transaction() as db:

        def denied(who, status):
            with pytest.raises(HTTPException) as err:
                ai.reserve(db, who, uuid4(), uuid4(), {}, fake["revision"])
            assert err.value.status_code == status

        denied(uuid4(), 403)
        job = uuid4()
        assert ai.reserve(db, owner, uuid4(), job, {}, 1) is None
        row = db.execute(
            """UPDATE private.ai_requests SET day=day-1,state='sent'
                            WHERE job=%s RETURNING *""",
            (job,),
        ).fetchone()
        row.update(
            db.execute("SELECT * FROM private.ai_reservations WHERE request=%s", (row["id"],)).fetchone()
        )
        assert row["maximum"] == 1409600
        assert not ai.reconcile(db, row, None, False)
        denied(owner, 429)
        # Rejected content is still billed. Yesterday's reconciled cost must
        # reduce today's cumulative room even after the daily ledger resets.
        assert not ai.reconcile(
            db,
            row,
            {
                "usage": {
                    "input_tokens": 100,
                    "output_tokens": 10,
                    "input_tokens_details": {"cached_tokens": 0},
                }
            },
            False,
        )
        assert not any(r["owner"] == owner for r in ai.totals(db))
        denied(owner, 429)
        terms.totalMicros = 1500
        assert ai.reserve(db, owner, uuid4(), uuid4(), {}, 1) is None
        ai.update(db, ai.Policy())
        assert (
            db.execute(
                "SELECT state FROM private.ai_requests WHERE owner=%s AND job<>%s", (owner, job)
            ).fetchone()["state"]
            == "released"
        )
        raise Rollback


@pytest.mark.parametrize("kind", ["scouting", "counter", "mistakes", "player", "death"])
def test_synthetic_isolation_and_version(session, kind, monkeypatch):
    c, owner, scope = session
    url = PREFIX + "/reports/assemble"
    body = {"scopeId": scope["id"], "synthetic": True, "practice": True, "kind": kind}
    r = c.post(url, json=body).json()
    assert c.post(url, json=body).json()["id"] == r["id"]
    assert r["teams"] == ["Blue", "Amber"] and r["module"] == "Synthetic"
    assert c.post(url, json={**body, "evidenceIds": ["/api/v1/evidence/vct-x"]}).status_code == 422
    assert c.post(url, json={**body, "sections": []}).status_code == 422
    if kind == "death":
        with pytest.raises(HTTPException):
            reports.package(r, ai.Policy(), "wrong-id")
        assert not r["brief"]
    payload = reports.package(r, ai.Policy(output=256))
    assert not payload["store"] and ai.fits(payload, 4096)
    assert not any(k in str(payload) for k in ["guide-", "VCT", "LOUD", str(owner), scope["id"]])
    assert all(s["source"] == reports.EXERCISE for s in r["sections"] if reports.granted(s, "ai"))
    assert all(key in r["refs"] for s in r["sections"] for key in s["support"] + s["contrary"])
    path = PREFIX + "/reports/" + r["id"]
    assert [s["id"] for s in c.get(path + "/briefing").json()["sections"]] == r["brief"]
    monkeypatch.setenv("COACH_PDF_DISABLED", "1")
    assert c.get(path + "/briefing").status_code == 200
    assert c.get(path + "/print?version=" + r["id"]).status_code == 200
    monkeypatch.delenv("COACH_PDF_DISABLED")
    monkeypatch.setattr(printing, "CAP", 1)
    assert c.get(path + "/print?version=" + r["id"]).status_code == 413
    assert (
        c.post(path + "/exports", json={"versionId": r["id"], "sectionIds": r["printable"]}).status_code
        == 413
    )
    monkeypatch.setattr(reports, "EXERCISE_PIN", "synthetic-new")
    assert c.get(path).status_code == 410


@pytest.mark.parametrize("paper", ["A4", "Letter"])
def test_full_exercise_with_cached_actions(session, paper, monkeypatch):
    from backend.document import pdf
    from benchmarks.coach_preview import verify_pdf

    c, _, scope = session
    report = c.post(
        PREFIX + "/reports/assemble",
        json={"scopeId": scope["id"], "kind": "counter", "synthetic": True, "practice": True},
    ).json()
    assert len(report["printable"]) == 7
    for section in report["sections"]:
        if section["category"] == "Synthetic":
            section.update(interpretation=reports.ACTIONS["alternative"], model=ai.MODEL)
    view = printing.projection(report, report["printable"], paper)
    assert printing.html(view).count(ai.MODEL) == 4
    data = pdf(view)
    assert verify_pdf(data, paper, report["sections"]) > 1
    streams = b"".join(
        zlib.decompress(item) for item in re.findall(rb"stream\n(.*?)\nendstream", data, re.DOTALL)
    )
    assert streams.count(ai.MODEL.encode()) == 4
    for s in report["sections"]:
        if s["category"] == "Synthetic":
            assert f"{4 * s['values']['percent']:.2f} 6 re".encode() in streams
    monkeypatch.setattr(reports, "granted", lambda *_: False)
    with pytest.raises(HTTPException) as err:
        printing.projection(report, report["printable"], paper)
    assert err.value.status_code == 403


def test_budget_authority(monkeypatch):
    terms = {
        "version": "fixture",
        "model": ai.MODEL,
        "context": 4000,
        "globalMicros": 9000,
        "codeMicros": 5000,
        "expires": 4102444800,
        "input": 100,
        "cached": 20,
        "output": 500,
        "reviewedDataControls": True,
    }
    monkeypatch.setenv("COACH_AI_APPROVAL", json.dumps(terms))
    monkeypatch.setenv("OPENAI_GLOBAL_DAILY_BUDGET_USD", "0.008")
    monkeypatch.setenv("OPENAI_PER_CODE_DAILY_BUDGET_USD", "0.001")
    assert ai.authorization().globalMicros == 8000 and ai.authorization().codeMicros == 1000
    monkeypatch.setenv("COACH_AI_APPROVAL", json.dumps({**terms, "expires": 1}))
    assert ai.authorization() is None
    monkeypatch.setenv("OPENAI_PER_CODE_DAILY_BUDGET_USD", "-1")
    assert ai.ceiling("OPENAI_PER_CODE_DAILY_BUDGET_USD") == 0


def test_priority_and_print_denial(monkeypatch):
    rows = [
        {"map": "A", "side": side, "id": key, "recurrence": n, "effect": delta, "unit": unit}
        for key, side, n, delta, unit in [
            ("a", "Attack", 2, 1, "rate"),
            ("b", "Defense", 2, 9, "rate"),
            ("c", "Attack", 2, 3, "rate"),
            ("d", "Attack", 3, 1, "rate"),
            ("e", "General", 1, 100, "rate"),
        ]
    ]
    assert reports.briefing(rows, "Attack") == ["d", "c", "a"]
    rows[0]["unit"] = "time"
    assert reports.briefing(rows, "Attack") == ["d", "a", "c"]
    assert not reports.granted({"source": "GRID Starter"}, "ai")
    assert not reports.granted({"source": "GRID Starter"}, "print")
    s = {
        **reports.practice()[0],
        "source": "VCT Reference",
        "pin": "fixture",
        "category": "Observed",
        "values": {"total": 40, "percent": 65},
        "metric": "Round wins",
        "support": ["a", "b", "c"],
        "value": "26/40 (65%)",
    }
    report = {"sections": [s], "created": "2026-12-15"}
    monkeypatch.setitem(reports.GRANTS, ("fixture", "print"), 4102444800)
    view = printing.projection(report, [s["id"]], "Letter")
    assert 'value="65"' in printing.html(view) and view["blocks"][0]["percent"] == 65
    from backend.document import pdf

    assert b"260.00 6 re" in b"".join(
        zlib.decompress(v) for v in re.findall(rb"stream\n(.*?)\nendstream", pdf(view), re.DOTALL)
    )
    report["sections"].append({**s, "id": "other"})
    with pytest.raises(HTTPException):
        printing.projection(report, [s["id"], "other"], "A4")
    monkeypatch.setitem(reports.GRANTS, ("fixture", "print"), 0)
    with pytest.raises(HTTPException):
        printing.projection(report, [s["id"]], "A4")


def test_control_edits_and_outage(monkeypatch):
    from contextlib import nullcontext

    import httpx

    class Rollback(Exception):
        pass

    with pytest.raises(Rollback), transaction() as db:
        monkeypatch.setattr("backend.ai.transaction", lambda: nullcontext(db))
        monkeypatch.setenv("OPENAI_API_KEY", "fixture")
        monkeypatch.setattr(
            ai, "provider", lambda *args: {"data": [{"id": ai.MODEL}, {"id": "invalid/path"}]}
        )
        db.execute("UPDATE private.ai_settings SET checked=NULL")
        row = ai.discover()
        assert row["models"] == [ai.MODEL] and row["connection"] == "Connected"
        for status in [401, 503]:

            def outage(*args, status=status):
                raise httpx.HTTPStatusError(
                    "test",
                    request=httpx.Request("GET", "https://example.invalid"),
                    response=httpx.Response(status),
                )

            db.execute("UPDATE private.ai_settings SET checked=NULL")
            monkeypatch.setattr(ai, "provider", outage)
            assert ai.discover()["connection"] == (
                "Access denied" if status == 401 else "Provider unavailable"
            )
        revision = ai.settings()["revision"]
        assert ai.change(ai.Edit(revision=revision, versions=12))["versions"] == 12
        with pytest.raises(HTTPException):
            ai.change(ai.Edit(revision=revision))
        assert ai.disable()["enabled"] is False
        raise Rollback


def test_atomic_worker_simulation(session, monkeypatch):
    from contextlib import nullcontext

    from backend import coach_work

    _, owner, _ = session
    r = assemble(session)
    version = UUID(r["id"])
    p = approved(monkeypatch)
    section = {
        "id": "case",
        "metric": "Round wins",
        "side": "Defense",
        "recurrence": 3,
        "contrary": [],
        "values": {"wins": 4, "total": 7},
        "source": "Test only",
    }
    synthetic = {"kind": "counter", "reason": "", "sections": [section]}
    monkeypatch.setattr(reports, "saved", lambda v, o: synthetic)
    monkeypatch.setattr(reports, "granted", lambda s, p: s["source"] == "Test only")
    sent = []

    def fake(path, key, payload):
        assert path == "responses" and "Test only" not in payload["input"]
        sent.append(path)
        return {
            "model": ai.MODEL,
            "status": "completed",
            "usage": {
                "input_tokens": 100,
                "input_tokens_details": {"cached_tokens": 0},
                "output_tokens": 10,
            },
            "output": [
                {
                    "type": "message",
                    "content": [
                        {"type": "output_text", "text": '{"claims":[{"id":"case","action":"review"}]}'}
                    ],
                }
            ],
        }

    monkeypatch.setattr(ai, "provider", fake)

    class Rollback(Exception):
        pass

    with pytest.raises(Rollback), transaction() as db:
        monkeypatch.setattr("backend.coach_work.transaction", lambda: nullcontext(db))
        body = reports.Generate(versionId=version, confirm=True, revision=1)
        job = coach_work.submit_ai(body, owner, None)["job"]
        assert job == coach_work.submit_ai(body, owner, None)["job"]
        current = db.execute(
            "UPDATE private.jobs SET state='PROCESSING',lease=now()+interval '2 minutes',token=gen_random_uuid() WHERE id=%s RETURNING *",
            (job,),
        ).fetchone()
        choice = coach_work.compute(current)
        assert choice["choices"] == {"case": "review"}
        coach_work.finish(db, current, choice)
        assert coach_work.submit_ai(body, owner, None)["cached"]
        assert coach_work.compute(current) is None and sent == ["responses"]
        assert (
            db.execute(
                "SELECT count(*) n FROM private.ai_interpretations WHERE owner=%s", (owner,)
            ).fetchone()["n"]
            == 1
        )
        p["policy"]["enabled"] = False
        with pytest.raises(HTTPException):
            coach_work.submit_ai(body, owner, None)
        raise Rollback
