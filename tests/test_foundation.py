import logging

import pytest
from fastapi.testclient import TestClient

from backend.app import app
from backend.config import Settings
from backend.metrics import audit
from scripts.validate import read, validate


def test_handoff():
    assert "HANDOFF-" in validate(read())


@pytest.mark.parametrize(
    "name,original,changed",
    [
        ("AGENTS", "HANDOFF-", "STALE-"),
        ("PROGRESS", "/58", "/59"),
        ("PROGRESS", "- Phase 1 ", "- Phase 11 "),
        ("PROGRESS", "| 1B |", "| 1Z |"),
        ("AGENTS", "Local verification", "GRID_API_KEY=sample-secret"),
        ("PROGRESS", "PLANNED > IN_PROGRESS", "PLANNED > COMPLETED"),
        ("MASTER_PLAN", "REQ-CORE-001", "REQ-CORE-999"),
        ("DECISIONS", "### ADR-002", "### ADR-001"),
        ("DECISIONS", "HANDOFF-0A-001", "HANDOFF-0A-002"),
        ("PROGRESS", "### HANDOFF-0B-001", "### HANDOFF-0A-001"),
        ("KNOWN_ISSUES", "| ISSUE-001 |", "| ISSUE-002 |"),
    ],
)
def test_reject_drift(name, original, changed):
    docs = read()
    docs[name] = docs[name].replace(original, changed, 1)
    with pytest.raises(ValueError):
        validate(docs)


def test_health_without_keys(monkeypatch, caplog):
    for key in (
        "GRID_API_KEY",
        "OPENAI_API_KEY",
        "GITHUB_TOKEN",
        "CHIRO_API_KEY",
        "CITO_API_KEY",
        "YOUTUBE_API_KEY",
    ):
        monkeypatch.delenv(key, raising=False)
    with caplog.at_level(logging.INFO), TestClient(app) as client:
        assert client.get("/api/v1/health").json() == {"status": "ready"}
        canary = "secret-canary-8731"
        monkeypatch.setenv("GRID_API_KEY", canary)
        audit("failed", error=RuntimeError(canary), status=canary)
        audit(canary, headers={"authorization": canary})
        assert canary not in client.get("/api/v1/health").text + caplog.text
    monkeypatch.delenv("SESSION_SECRET")
    with pytest.raises(RuntimeError):
        Settings()


def test_blocker_stops_acceptance():
    docs = read()
    docs["KNOWN_ISSUES"] += "\n| ISSUE-999 | Blocking | 0B | High | Check |\n"
    with pytest.raises(ValueError, match="Unresolved blocker"):
        validate(docs)
