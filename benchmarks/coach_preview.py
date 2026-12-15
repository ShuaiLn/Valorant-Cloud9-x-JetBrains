"""Phase 6 local billing and protected Preview verification. Replay is offline."""

import json
import os
import subprocess
import sys
import time
from contextlib import closing
from pathlib import Path

import httpx

from benchmarks.hosted import client, database, save, signed
from scripts.preview import ORIGIN, ROOT, load_preview, protection

API = "/api/v1"
PRICE = "P6-20261215-nano"
MODEL = "gpt-5.4-nano"


def call(c, path, body=None, expected=200, method=None):
    response = c.request(method or ("GET" if body is None else "POST"), API + path, json=body)
    if response.status_code != expected:
        raise RuntimeError(path.split("?")[0], response.status_code, expected)
    return response.json()


def wait(c, work):
    for delay in (2, 3, 5, 10, 15, 20, 20):
        time.sleep(delay)
        job = call(c, "/jobs/" + work["job"])
        if job["state"] == "COMPLETED":
            return
        if job["state"] not in {"PROCESSING", "QUEUED"}:
            raise RuntimeError(job["state"])
    raise TimeoutError("Leave all reservations in place")


def ledger(db, owner):
    return db.execute(
        """SELECT model,state,maximum,input_tokens,output_tokens,cached,cost,
           pricing->>'version' AS price FROM private.ai_requests a
           JOIN private.ai_reservations r ON r.request=a.id
           LEFT JOIN private.ai_usage u ON u.request=a.id WHERE owner=%s ORDER BY created""",
        (owner,),
    ).fetchall()


def generate(c, admin, db, visitor):
    """Single run. The environment approval is pinned to this temporary visitor."""
    start = call(admin, "/admin/ai/settings")
    assert not start["enabled"] and not ledger(db, visitor["id"])
    assert (
        start["pricing"] == PRICE
        and start["cumulativeCeiling"] == start["ceiling"] == start["codeCeiling"] == 4000
    )
    assert call(admin, "/admin/ai/usage")["total"]["requests"] == 0
    settings = call(admin, "/admin/ai/test", {})
    assert MODEL in settings["models"] and settings["connection"] == "Connected"
    assert call(admin, "/admin/ai/test", {})["checked"] == settings["checked"]
    assert call(c, "/admin/ai/settings", expected=401)
    policy = {
        "model": MODEL,
        "revision": settings["revision"],
        "globalMicros": 4000,
        "codeMicros": 4000,
        "output": 256,
        "daily": 3,
        "enabled": True,
    }
    call(admin, "/admin/ai/settings", {**policy, "globalMicros": 4001}, 422, "PATCH")
    scope = call(
        c,
        "/scopes/resolve",
        {"teams": ["vct:LOUD", "vct:Team Vitality"], "n": 5, "modules": ["Results"]},
    )
    visitor["scope"] = scope["id"]
    base = {"scopeId": scope["id"], "kind": "counter"}
    real = call(c, "/reports/assemble", base)
    assert real["reason"] and not real["printable"] and real["brief"]
    data = {}
    try:
        current = call(admin, "/admin/ai/settings", policy, method="PATCH")
        assert current["inputCap"] == 4096 and not current["automatic"]

        def request(r):
            return {"versionId": r["id"], "confirm": True, "revision": current["revision"]}

        call(c, "/reports/generate", request(real), 403)
        for kind in ("scouting", "counter", "death", "player"):
            report = call(
                c,
                "/reports/assemble",
                {**base, "kind": kind, "synthetic": True, "practice": kind == "counter"},
            )
            assert (
                not report["reason"]
                and report["module"] == "Synthetic"
                and report["teams"] == ["Blue", "Amber"]
            )
            assert all(s["category"] in ("Preparation", "Synthetic") for s in report["sections"])
            path = "/reports/generate"
            if kind == "death":
                path = "/deaths/drill-round-4/explain"
                call(c, "/deaths/foreign/explain", request(report), 403)
            if kind == "player":
                call(c, path, request(report), 429)
                break
            work = call(c, path, request(report), 202)
            assert not work["cached"]
            from backend import jobs

            assert call(admin, "/admin/ai/usage")["total"]["held"] == 1139200
            assert call(c, path, request(report), 202)["job"] == work["job"]
            assert jobs.execute()
            assert call(c, "/jobs/" + work["job"])["state"] == "COMPLETED"
            repeat = call(c, path, request(report), 202)
            assert repeat["cached"] and repeat["job"] == work["job"]
            view = call(c, "/reports/" + report["id"])
            interpreted = [s for s in view["sections"] if "interpretation" in s]
            assert interpreted and all(
                s["model"] == MODEL and s["support"] and s["limitation"] for s in interpreted
            )
            data[kind] = len(interpreted)
            print(kind, "cited selections", len(interpreted), flush=True)
    finally:
        stopped = call(admin, "/admin/ai/disable", {})
        assert not stopped["enabled"]
        print("Generation off", ledger(db, visitor["id"]), flush=True)
    call(c, path, request(report), 403)
    rows = ledger(db, visitor["id"])
    assert len(rows) == 3
    for r in rows:
        assert r["state"] == "accepted" and r["price"] == PRICE and r["maximum"] == 1139200
        assert r["cost"] == 200 * r["input_tokens"] - 180 * r["cached"] + 1250 * r["output_tokens"]
    total = call(admin, "/admin/ai/usage")["total"]
    assert (
        total["spent"] == sum(r["cost"] for r in rows) and not total["held"] and not total["unresolved"]
    )
    print("Reconciled", total)
    with (ROOT / "benchmarks" / f"coach-local-usage-{time.time_ns()}.json").open("x") as f:
        json.dump({"ledger": rows, "cited": data, "total": total}, f)


def local_live():
    from fastapi.testclient import TestClient

    from backend import ai, auth, scopes
    from backend.app import app
    from backend.config import settings
    from scripts.provider_check import configure

    if not settings.local or not __debug__:
        raise RuntimeError("Local SDK and assertion checks required")
    # Only a fresh server-side approval may enable another run. The 2026-12-15
    # ledger is permanent and cannot be replayed even with valid terms.
    with auth.transaction() as db:
        if db.execute(
            "SELECT 1 FROM private.ai_reservations WHERE pricing->>'version'=%s", (PRICE,)
        ).fetchone():
            raise RuntimeError("Already attempted. Inspect the ledger.")
        assert not db.execute(
            "SELECT 1 FROM private.jobs WHERE state IN ('PROCESSING','QUEUED','WAITING_RETRY','PAUSED_BUDGET')"
        ).fetchone()
        initial = ai.Policy(**ai.settings_row(db)["policy"])
        assert not initial.enabled and not initial.globalMicros
    env = ai.authorization()
    if (
        not env
        or env.version != PRICE
        or env.model != MODEL
        or env.totalMicros != 4000
        or env.allowAutomatic
    ):
        raise RuntimeError("No active synthetic testing approval")
    configure("models")
    owner, code = auth.issue(days=1, label="Local synthetic acceptance")
    scopes.reference_rosters = lambda source: {}
    os.environ["COACH_AI_APPROVAL"] = env.model_copy(update={"owner": str(owner)}).model_dump_json()

    def session():
        return TestClient(app, base_url="https://127.0.0.1", headers={"Origin": settings.origin})

    c, admin = session(), session()
    try:
        call(c, "/auth/access-code", {"code": code})
        call(admin, "/auth/admin", {"password": (ROOT / "administrator.private").read_text().strip()})
        with auth.transaction() as db:
            generate(c, admin, db, {"id": owner})
        cached = call(c, "/reports/recent")
        versions = call(c, "/reports?scopeId=" + cached[0]["scope"])
        for k in ("scouting", "counter", "death"):
            rid = next(v["id"] for v in versions if v["kind"] == k and v["synthetic"])
            r = call(c, "/reports/" + rid)
            assert any("interpretation" in s for s in r["sections"])
            if k == "counter":
                assert all(
                    "interpretation" in s for s in call(c, "/reports/" + rid + "/briefing")["sections"]
                )
                assert MODEL in c.get(API + f"/reports/{rid}/print?version={rid}").text
        call(admin, "/auth/logout", {})
    finally:
        with auth.transaction() as db:
            if ai.Policy(**ai.settings_row(db, True)["policy"]) != initial:
                ai.update(db, initial)
        auth.revoke(owner)
        print("Local policy restored. Temporary visitor revoked.")


def browser(visitor):
    allowed = [
        "PATH",
        "APPDATA",
        "LOCALAPPDATA",
        "PROGRAMDATA",
        "SYSTEMROOT",
        "COMSPEC",
        "SYSTEMDRIVE",
        "USERPROFILE",
        "TEMP",
        "TMP",
        "PATHEXT",
        "PROGRAMFILES",
        "PROGRAMFILES(X86)",
        "WINDIR",
        "HOMEDRIVE",
        "HOMEPATH",
    ]
    env = {name: value for name, value in os.environ.items() if name.upper() in allowed}
    env.update(
        COACH_SESSION=visitor["code"],
        COACH_ADMIN=(ROOT / "administrator-preview.private").read_text().strip(),
        MATCH_PREVIEW_PROTECTION=protection(),
    )
    p = subprocess.run(
        [
            "node",
            "node_modules/@playwright/test/cli.js",
            "test",
            "coach.spec.ts",
            "-c",
            "coach.config.ts",
        ],
        check=False,
        env=env,
        cwd="frontend",
        capture_output=True,
        timeout=200,
    )
    data = p.stdout + p.stderr
    for key in ("COACH_SESSION", "COACH_ADMIN", "MATCH_PREVIEW_PROTECTION"):
        data = data.replace(env[key].encode(), b"[private]")
    print(data.decode("utf8", "replace")[-2400:].encode("ascii", "replace").decode())
    p.check_returncode()


def verify_pdf(data, paper, sections):
    sys.path.insert(0, str(ROOT / "cache/coach-pdf-check"))
    import pypdfium2 as pdfium

    text = []
    assert b"/StructTreeRoot" in data and b"/FontFile2" in data
    with closing(pdfium.PdfDocument(data)) as doc:
        for i, page in enumerate(doc):
            with (
                closing(page),
                closing(page.get_textpage()) as layer,
                closing(page.render(scale=1)) as image,
            ):
                w, h = page.get_size()
                assert (w, h) == ((595, 842) if paper == "A4" else (612, 792))
                assert bytes(image.buffer).count(0) > 150
                text.append(layer.get_text_bounded())
                assert f"Page {i + 1} of {len(doc)}" in text[-1]
                for j in range(layer.count_chars()):
                    x, y, a, b = layer.get_charbox(j)
                    assert 0 <= x <= w and 0 <= a <= w and 0 <= y <= h and 0 <= b <= h
    combined = " ".join(" ".join(text).split())
    for s in sections:
        assert s["response"] in combined and s["risk"] in combined
        if s["category"] == "Synthetic":
            assert s["value"] in combined and s["limitation"] in combined
    assert not any(s in combined for s in ["LOUD", "VCT", "http"])
    return len(text)


def exports(c, admin, db, visitor):
    assert not ledger(db, visitor["id"])
    row = call(admin, "/admin/ai/settings")
    assert not row["enabled"] and not row["globalMicros"] and not row["codeMicros"]
    call(c, "/admin/ai/usage", expected=401)
    call(
        admin,
        "/admin/ai/settings",
        {"model": MODEL, "revision": row["revision"], "globalMicros": 4001},
        422,
        "PATCH",
    )
    new = call(
        admin, "/admin/ai/settings", {"revision": row["revision"], "model": MODEL}, method="PATCH"
    )
    assert new["revision"] == row["revision"] + 1
    stopped = call(admin, "/admin/ai/disable", {})
    assert not stopped["enabled"] and not stopped["automatic"]
    scope = call(
        c,
        "/scopes/resolve",
        {"teams": ["vct:LOUD", "vct:Team Vitality"], "n": 5, "modules": ["Results"]},
    )
    assembly = {"scopeId": scope["id"], "kind": "counter"}
    real = call(c, "/reports/assemble", assembly)
    assert real["brief"] and not real["printable"]
    call(
        c,
        "/reports/generate",
        {"versionId": real["id"], "revision": real["revision"], "confirm": True},
        403,
    )
    call(c, f"/reports/{real['id']}/print?version={real['id']}", expected=403)
    r = call(c, "/reports/assemble", {**assembly, "synthetic": True, "practice": True})
    version = r["id"]
    path = "/reports/" + version
    assert call(c, path)["cached"] and len(r["sections"]) == 7
    assert call(c, path + "/briefing")["sections"] == [
        next(s for s in r["sections"] if s["id"] == k) for k in r["brief"]
    ]
    assert len(r["brief"]) == 3
    call(c, "/reports/generate", {"versionId": version, "revision": r["revision"], "confirm": True}, 403)
    results = []
    for paper in ("A4", "Letter"):
        html = c.get(API + path + f"/print?version={version}&paper={paper}").raise_for_status()
        assert "no-store" in html.headers["cache-control"]
        assert html.text.count("<meter") == 4 and html.text.count("<section>") == 7
        assert all(
            str(s["values"]["percent"]) + "%" in html.text
            for s in r["sections"]
            if s["category"] == "Synthetic"
        )
        started = time.perf_counter()
        work = call(
            c,
            path + "/exports",
            {"versionId": version, "sectionIds": r["printable"], "paper": paper},
            202,
        )
        wait(c, work)
        url = "/exports/" + work["id"]
        pdf = c.get(API + url).raise_for_status()
        took = time.perf_counter() - started
        assert (
            pdf.headers["content-type"] == "application/pdf"
            and "no-store" in pdf.headers["cache-control"]
        )
        count = verify_pdf(pdf.content, paper, r["sections"])
        call(c, url, expected=404)
        worker = db.execute(
            "SELECT cpu,elapsed,peak,attempt FROM private.usage WHERE job=%s", (work["job"],)
        ).fetchone()
        record = {
            "paper": paper,
            "html": len(html.content),
            "pdf": len(pdf.content),
            "pages": count,
            "secondsIncludingPoll": round(took, 3),
            "htmlTiming": html.headers.get("server-timing"),
            "pdfTiming": pdf.headers.get("server-timing"),
            "worker": worker,
        }
        results.append(record)
        print(record, flush=True)
    assert not ledger(db, visitor["id"])
    save(
        "coach-exports",
        {
            "results": results,
            "historicalSections": len(real["sections"]),
            "priorities": len(real["brief"]),
        },
    )


def compare_reference(c):
    """Hash only the approved team projection. Exclude visitor/version identifiers."""
    import hashlib

    request = {"teams": ["vct:LOUD", "vct:Team Vitality"], "n": 5, "modules": ["Results"]}
    scope = call(c, "/scopes/resolve", request)
    r = call(c, "/reports/assemble", {"scopeId": scope["id"], "kind": "counter"})
    brief = call(c, "/reports/" + r["id"] + "/briefing")
    assert brief["sections"] == [next(s for s in r["sections"] if s["id"] == key) for key in r["brief"]]
    assert not r["printable"] and r["reason"] and len(r["sections"]) == 33 and len(r["brief"]) == 13
    stable = {
        k: r[k]
        for k in ("algorithm", "kind", "module", "teams", "focus", "sections", "refs", "brief", "gaps")
    }
    return hashlib.sha256(json.dumps(stable, sort_keys=True).encode()).hexdigest()


def hosted_retest():
    """Exercise the three hosted paths once, under an expiring single-code approval."""
    if not __debug__:
        raise RuntimeError("Assertions required")
    load_preview(admin=True)
    assert httpx.get(ORIGIN, follow_redirects=False).status_code in (302, 401)
    path = ROOT / "temporary/phase6-provider-retest.private"
    visitor = json.loads(path.read_bytes())
    price = "P6-20261215-hosted"
    with client() as admin, client() as c, database() as db:
        call(
            admin,
            "/auth/admin",
            {"password": (ROOT / "administrator-preview.private").read_text().strip()},
        )
        call(c, "/auth/access-code", {"code": visitor["code"]})
        start = call(admin, "/admin/ai/settings")
        assert not start["enabled"] and not start["globalMicros"] and not start["codeMicros"]
        assert (
            start["pricing"] == price
            and start["cumulativeCeiling"] == start["ceiling"] == start["codeCeiling"] == 4000
        )
        assert not ledger(db, visitor["id"]) and not call(admin, "/admin/ai/usage")["total"]["requests"]
        check = call(admin, "/admin/ai/test", {})
        print("Discovery", check.get("discovery"), check["connection"], check["checked"], flush=True)
        assert check["connection"] == "Connected" and MODEL in check["models"]
        assert call(admin, "/admin/ai/test", {})["checked"] == check["checked"]
        scope = call(
            c,
            "/scopes/resolve",
            {"teams": ["vct:LOUD", "vct:Team Vitality"], "n": 5, "modules": ["Results"]},
        )
        policy = {
            "revision": check["revision"],
            "model": MODEL,
            "enabled": True,
            "globalMicros": 4000,
            "codeMicros": 4000,
            "daily": 3,
            "output": 256,
        }
        results = {}
        try:
            current = call(admin, "/admin/ai/settings", policy, method="PATCH")
            assert current["inputCap"] == 4096 and not current["automatic"]
            for kind in ("scouting", "counter", "death"):
                r = call(
                    c, "/reports/assemble", {"scopeId": scope["id"], "kind": kind, "synthetic": True}
                )
                assert r["module"] == "Synthetic" and not r["reason"] and r["teams"] == ["Blue", "Amber"]
                assert all(s["category"] == "Synthetic" for s in r["sections"])
                endpoint = "/deaths/drill-round-4/explain" if kind == "death" else "/reports/generate"
                body = {"versionId": r["id"], "revision": current["revision"], "confirm": True}
                work = call(c, endpoint, body, 202)
                assert not work["cached"]
                wait(c, work)
                repeat = call(c, endpoint, body, 202)
                assert repeat["cached"] and repeat["job"] == work["job"]
                saved = call(c, "/reports/" + r["id"])
                selected = [s for s in saved["sections"] if "interpretation" in s]
                assert selected and all(
                    s["model"] == MODEL and s["limitation"] and s["support"] for s in selected
                )
                if kind == "counter":
                    brief = call(c, "/reports/" + r["id"] + "/briefing")
                    assert brief["sections"] == [
                        next(s for s in saved["sections"] if s["id"] == k) for k in saved["brief"]
                    ]
                results[kind] = len(selected)
                print(kind, len(selected), "cached and linked", flush=True)
        finally:
            off = call(admin, "/admin/ai/disable", {})
            assert not off["enabled"]
            rows = ledger(db, visitor["id"])
            print("Stopped", rows, flush=True)
            reset = call(
                admin,
                "/admin/ai/settings",
                {"model": MODEL, "revision": off["revision"]},
                method="PATCH",
            )
            assert not reset["enabled"] and not reset["globalMicros"] and not reset["codeMicros"]
        assert len(rows) == 3
        for r in rows:
            assert r["price"] == price and r["state"] == "accepted" and r["maximum"] == 1139200
            assert r["cost"] == 200 * r["input_tokens"] - 180 * r["cached"] + 1250 * r["output_tokens"]
        total = call(admin, "/admin/ai/usage")["total"]
        assert total["spent"] == sum(r["cost"] for r in rows) and total["spent"] + 315200 < 10**9
        assert not total["held"] and not total["unresolved"] and total["requests"] == 3
        save(
            "coach-provider-pass",
            {
                "discovery": check.get("discovery"),
                "hostedLedger": rows,
                "cited": results,
                "total": total,
            },
        )
        call(admin, "/admin/access-codes/" + visitor["id"], method="DELETE")
        assert c.get(API + "/auth/session").status_code == 401
        call(admin, "/auth/logout", {})
        path.unlink()


def run(mode):
    if mode == "hosted-retest":
        return hosted_retest()
    if mode == "replay":
        register = json.loads(Path("docs/phase-6.json").read_bytes())
        from scripts.revision import sha

        for name, expected in register["captures"].items():
            path = ROOT / "benchmarks" / name
            if path.parent != ROOT / "benchmarks" or sha(path) != expected:
                raise ValueError("Capture mismatch")
            data = json.loads(path.read_bytes())
            if "ledger" in data:
                cost = sum(
                    200 * r["input_tokens"] - 180 * r["cached"] + 1250 * r["output_tokens"]
                    for r in data["ledger"]
                )
                if not (
                    cost == data["total"]["spent"] == 315200
                    and not data["total"]["held"]
                    and len(data["ledger"]) == 3
                ):
                    raise ValueError("Billing mismatch")
                print("Local OpenAI", data["total"])
            elif "comparison" in data:
                if not (
                    data["discovery"]["httpStatus"] == 401
                    and data["discovery"]["category"] == "invalid_api_key"
                    and data["comparison"]["configured"]
                    and not data["billedRequests"]
                ):
                    raise ValueError("Discovery failure mismatch")
                print("Protected Preview initial discovery", data["discovery"])
            elif "hostedLedger" in data:
                rows = data["hostedLedger"]
                if not (
                    data["discovery"] == {"httpStatus": 200, "modelListed": True}
                    and data["cited"] == {"scouting": 4, "counter": 4, "death": 1}
                    and len(rows) == data["total"]["requests"] == 3
                    and all(
                        r["state"] == "accepted"
                        and r["model"] == "gpt-5.4-nano"
                        and r["price"] == "P6-20261215-hosted"
                        and r["maximum"] == 1139200
                        and r["cost"]
                        == 200 * r["input_tokens"] - 180 * r["cached"] + 1250 * r["output_tokens"]
                        <= r["maximum"]
                        for r in rows
                    )
                    and sum(r["cost"] for r in rows) == data["total"]["spent"] == 315200
                    and not any(data["total"][k] for k in ("held", "unresolved", "active"))
                ):
                    raise ValueError("Hosted generation mismatch")
                print("Protected Preview OpenAI", data["total"])
            elif data.get("classification") == "MEASURED_PREVIEW":
                if [(r["paper"], r["pages"], r["pdf"]) for r in data["results"]] != [
                    ("A4", 3, 30510),
                    ("Letter", 3, 30510),
                ]:
                    raise ValueError("Export mismatch")
                print("Protected Preview", [(r["paper"], r["pages"], r["pdf"]) for r in data["results"]])
            else:
                raise ValueError("Unknown evidence")
        return
    if mode == "live":
        return local_live()
    if mode == "reference-local":
        from fastapi.testclient import TestClient

        from backend import auth, scopes
        from backend.app import app
        from backend.config import settings

        assert settings.local
        scopes.reference_rosters = lambda source: {}
        owner, code = auth.issue(days=1, label="Report reference check")
        try:
            c = TestClient(app, base_url="https://127.0.0.1", headers={"Origin": settings.origin})
            call(c, "/auth/access-code", {"code": code})
            print(compare_reference(c))
        finally:
            auth.revoke(owner)
        return
    if mode not in ("status", "browser", "exports", "reference-preview") or not __debug__:
        raise ValueError("Unknown check or disabled assertions")
    load_preview(admin=True)
    assert httpx.get(ORIGIN, follow_redirects=False).status_code in (302, 401)
    with client() as c, client() as admin, database() as db:
        password = (ROOT / "administrator-preview.private").read_text().strip()
        call(admin, "/auth/admin", {"password": password})
        visitor = call(
            admin, "/admin/access-codes", {"label": "Scoped Phase 6 verification", "days": 1}, 201
        )
        try:
            if mode == "browser":
                return browser(visitor)
            call(c, "/auth/access-code", {"code": visitor["code"]})
            if mode == "reference-preview":
                print(compare_reference(c))
                return
            if mode == "exports":
                exports(c, admin, db, visitor)
            elif mode == "status":
                row = call(admin, "/admin/ai/settings")
                print(
                    {
                        k: row[k]
                        for k in (
                            "model",
                            "enabled",
                            "pricing",
                            "available",
                            "connection",
                            "ceiling",
                            "cumulativeCeiling",
                        )
                    }
                )
                print("Billing", ledger(db, visitor["id"]))
                print(
                    c.post(
                        API + "/internal/preview/measure?inventory=true", headers=signed("inventory.")
                    )
                    .raise_for_status()
                    .json()
                )
            else:
                raise ValueError
        finally:
            call(admin, "/admin/access-codes/" + visitor["id"], method="DELETE")
            call(admin, "/auth/logout", {})


if __name__ == "__main__":
    run(sys.argv[1] if len(sys.argv) > 1 else "replay")
