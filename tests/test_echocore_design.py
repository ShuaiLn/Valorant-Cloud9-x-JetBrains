"""EchoCore foundation. No external service calls or grant changes."""

from pathlib import Path

import pytest

from scripts.package import DESIGN, check_mark, sources


def test_review_is_private_and_only_the_approved_mark_is_packaged():
    files = set(sources())
    assert DESIGN <= files
    assert {f for f in files if f.suffix == ".png"} == {Path("logo.png")}
    assert not any("review" in f.parts or f.name.endswith(".test.ts") for f in files)
    assert Path("frontend/src/device-worker.ts") in files


def test_brand_rejects_same_size_substitution(tmp_path, monkeypatch):
    data = Path("logo.png").read_bytes()
    monkeypatch.chdir(tmp_path)
    path = Path("logo.png")
    for offset in (0, 17, -1):
        changed = bytearray(data)
        changed[offset] ^= 1
        path.write_bytes(changed)
        with pytest.raises(AssertionError):
            check_mark(path)


def test_print_brand_preserves_original_source_and_grant():
    from backend import printing, reports

    item = reports.practice()[0]
    source = item["source"]
    assert reports.granted(item, "print") and not reports.granted(item, "ai")
    view = printing.projection({"sections": [item], "created": "2026-12-20"}, [item["id"]], "A4")
    html = printing.html(view)
    assert "EchoCore practice guide" in html and "Match Room" not in html
    assert item["source"] == source == reports.PRACTICE
    assert not reports.granted(dict(item, source="EchoCore practice guide"), "print")


@pytest.mark.parametrize("state", ["COMPLETED", "QUEUED", "WAITING_RETRY"])
def test_settlement_checks_capacity_after_charging_only_for_new_work(state):
    from unittest.mock import MagicMock

    from backend import resources

    calls = []
    db = MagicMock()

    def execute(query, params=None):
        result = MagicMock()
        result.rowcount = 0
        if "FOR UPDATE" in query:
            calls.append("lock")
            row = {
                "period": resources.month(),
                "cpu": 2,
                "cpu_limit": 10080,
                "reported_cpu": None,
                "baseline": 0,
                "database_start": 0,
                "elapsed": 1,
                "invocations": 1,
                "payload": 0,
            }
            result.fetchone.return_value = row
        if "DELETE FROM private.reservations WHERE expires" in query:
            calls.append("expire")
        if "SET cpu=cpu+" in query:
            calls.append("charge")
            assert params[0] == 0.125
        if "SELECT state,step" in query:
            result.fetchone.return_value = {"state": state, "step": 1}
        if "sum(cpu)" in query:
            result.fetchone.return_value = {"cpu": 0, "calls": 0, "n": 0}
        if "pg_database_size" in query:
            calls.append("storage")
            result.fetchone.return_value = {"size": 400_000_000}
        if "SELECT cpu,calls" in query:
            result.fetchone.return_value = None
        if "PAUSED_BUDGET" in query:
            calls.append("pause")
        if "DELETE FROM private.reservations WHERE job" in query:
            calls.append("release")
        return result

    db.execute.side_effect = execute
    resources.reconcile(
        db, {"id": 7, "step": 1}, None, {"cpu_s": 0.125, "elapsed_s": 1, "rss_bytes": 500, "bytes": 0}
    )
    assert calls == ["lock", "expire", "charge"] + (
        ["release"] if state == "COMPLETED" else ["lock", "expire", "storage", "release", "pause"]
    )
