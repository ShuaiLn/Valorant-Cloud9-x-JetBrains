import json
from datetime import datetime
from pathlib import Path

from backend.config import GRID_END, GRID_REVISION
from benchmarks.feasibility import task_rights


def test_permission_refresh_keeps_sample_and_label_gates(monkeypatch):
    grant = json.loads(Path("docs/phase-5-authorization.json").read_bytes())
    assert grant["revision"] == GRID_REVISION
    assert datetime.fromisoformat(grant["expires"]).timestamp() == GRID_END
    assert grant["training"]["authorized"] and not grant["training"]["executionInPhase5"]
    assert task_rights(10)["7B"] == ["Infeasible in scope"]
    assert task_rights(210)["placement"] == ["No verified landing"]
    assert task_rights(210)["joint"] == ["Undetermined"]
    monkeypatch.setenv("GRID_DISABLED", "1")
    assert "Training deny" in task_rights(210)["joint"]
