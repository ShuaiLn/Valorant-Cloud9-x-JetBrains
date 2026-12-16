"""Checks at the HTTP boundary use short-lived isolated local codes."""

import secrets
from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager

import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient

from backend import auth, credentials, practice
from backend.app import app
from backend.config import settings, starter_until


@contextmanager
def signed(role):
    assert settings.local
    owner, code = auth.issue(1, "Integration check", role)
    client = TestClient(
        app,
        base_url="https://localhost/api/v1/",
        headers={"Origin": settings.origin},
        client=(secrets.token_hex(6), 5000),
    )
    try:
        assert client.post("auth/access-code", json={"code": code}).is_success
        yield client, owner
    finally:
        client.close()
        with auth.transaction() as db:
            db.execute("DELETE FROM private.codes WHERE id=%s", (owner,))


@pytest.mark.parametrize("role", ["visitor", "judge"])
def test_independent_source_grants(role):
    with signed(role) as (limited, _), signed("participant") as (local, uid):
        with ThreadPoolExecutor(2) as pool:
            requests = [pool.submit(c.get, "teams") for c in (local, limited)]
            assert [r.result().status_code for r in requests] == [200, 403]
        team = requests[0].result().json()[0]["id"]
        entries = limited.get("scopes/teams").json()["teams"]
        assert any(x["source"] == "VCT Reference" for x in entries)
        assert all(x["source"] != "GRID Starter" for x in entries)
        assert limited.get("directory").status_code == 403
        assert limited.post("scouting/matches", json={"team": team}).status_code == 403
        assert limited.post("scopes/resolve", json={"teams": [team]}).status_code == 403
        assert limited.post("practice", json={"view": "overview"}).status_code == 403
        assert limited.get("device/access").json()["enabled"] == (role == "judge")
        with auth.transaction() as db:
            db.execute(
                "UPDATE private.codes SET expires=now()+interval '45 seconds' WHERE id=%s", (uid,)
            )
        response = local.post("practice", json={"view": "overview"})
        assert response.is_success and 0 < response.json()["ttl"] <= 45
        assert "no-store" in response.headers["cache-control"]
        with auth.transaction() as db:
            db.execute("UPDATE private.codes SET revoked=true WHERE id=%s", (uid,))
        assert local.post("practice", json={"view": "overview"}).status_code == 401
        assert local.get("teams").status_code == 401
        assert starter_until.get() is None


def test_study_rechecks_grant_at_completion(monkeypatch):
    session = {"tag": "grid1-participant", "code_end": practice.GRID_END, "session_end": 0}
    monkeypatch.setattr(practice, "project", lambda _: {})
    with pytest.raises(HTTPException) as error:
        practice.practice(practice.Read(view="overview"), session)
    assert error.value.status_code == 403
    session["session_end"] = session["code_end"]

    def withdraw(_):
        monkeypatch.setenv("GRID_DISABLED", "1")
        return {}

    monkeypatch.setattr(practice, "project", withdraw)
    with pytest.raises(HTTPException) as error:
        practice.practice(practice.Read(view="overview"), session)
    assert error.value.status_code == 403


@pytest.mark.parametrize("missing", credentials.NAMES)
def test_optional_configuration_isolated(monkeypatch, missing, caplog):
    from backend import providers

    markers = {k: secrets.token_hex(24) for k in credentials.NAMES}
    for key, marker in markers.items():
        monkeypatch.setenv(key, marker)
    baseline = {row["source"]: row for row in providers.status()}
    monkeypatch.delenv(missing)
    assert credentials.credential(missing) is None
    for key in markers.keys() - {missing}:
        assert credentials.credential(key) == markers[key]
    allowed = {name for name, (key, _) in providers.SOURCES.items() if key == missing}
    allowed.update({"YOUTUBE_API_KEY": ["YouTube"], "GITHUB_TOKEN": ["GitHub"]}.get(missing, []))
    with signed("visitor") as (c, _):
        statuses = c.get("sources/status")
        assert statuses.is_success and c.get("health").is_success
        for row in statuses.json():
            if row["source"] not in allowed:
                assert row["health"] == baseline[row["source"]]["health"]
        failure = c.post("scopes/resolve", json={"key": next(iter(markers.values()))})
        assert failure.status_code == 422 and c.get("admin/integrations/status").status_code == 401
        assert not any(m in statuses.text + failure.text + caplog.text for m in markers.values())


def test_code_expiry_and_cached_eligibility():
    from benchmarks.phase3 import REQUEST

    with signed("participant") as (c, owner):
        scope = c.post("scopes/resolve", json=REQUEST).json()["id"]
        url = f"analysis/{scope}/overview"
        assert c.get(url).is_success
        with auth.transaction() as db:
            db.execute("UPDATE private.codes SET expires=now() WHERE id=%s", (owner,))
        assert c.get(url).status_code == 401 and c.get("device/access").status_code == 401


def test_document_budget_and_frozen_projection():
    from scripts.validate import read, validate

    docs = read()
    docs["AGENTS"] += "x" * 28000
    with pytest.raises(ValueError, match="budget"):
        validate(docs)
    docs = read()
    docs["AGENTS"] = docs["AGENTS"].replace("Feasibility stop-loss", "Omitted")
    with pytest.raises(ValueError, match="Compact instructions"):
        validate(docs)


def test_study_scoring_keeps_failed_and_missing_attempts():
    from dataclasses import replace

    from benchmarks.phase8_study import TASKS, VIEWS, Trial, score

    assert score([])["status"] == "NOT_RUN"
    trials = [
        Trial(i, task, v, "AB"[j], i % 2 == j, "submitted", 25 - j * 4, 2, True, True, True, False)
        for i in (1, 2, 3)
        for task in TASKS
        for j, v in enumerate(VIEWS)
    ]
    trials[0] = replace(trials[0], status="timeout", elapsed=300, hints=1)
    trials[1] = replace(trials[1], misread=True, errors=2)
    trials[2] = replace(trials[2], link=False)
    trials[3] = replace(trials[3], status="abandoned")
    result = score(trials)
    assert result["status"] == "SCORED" and result["interpretationReview"]
    sample = result["tasks"]["setup"]
    assert sample["briefMinusDetailSeconds"] == {"n": 2, "median": -4, "limits": [-4, -4]}
    assert sample["detail"]["attempts"] == 3 and sample["detail"]["successes"] == 2
    assert sample["detail"]["hints"] == 1 and sample["brief"]["errors"] == 2
    assert score(trials[:-1])["status"] == "INCOMPLETE"
    for invalid in (
        trials + trials[:1],
        [trials[0], replace(trials[1], case="A")],
        [replace(trials[0], elapsed=299)],
    ):
        with pytest.raises(ValueError):
            score(invalid)
