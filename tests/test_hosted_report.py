"""Exercise the reporting gates without using the cloud or writing benchmark evidence."""

import os
import sys

import pytest

from benchmarks.hosted_report import summary
from scripts import preview


def test_preview_environment_is_explicit_and_scoped(monkeypatch, tmp_path):
    app = (
        f"postgresql://match_app.{preview.PROJECT}:example@{preview.POOL}:6543/postgres?sslmode=require"
    )
    admin = app.replace("match_app", "postgres").replace("6543", "5432")
    env = {k: "example" for k in preview.RUNTIME}
    env.update(
        APP_ENV="preview",
        APP_BASE_URL=preview.ORIGIN,
        MATCH_PREVIEW_ORIGIN=preview.ORIGIN,
        MATCH_PREVIEW_CODE="sample",
        DIRECT_DATABASE_URL=admin,
        DATABASE_URL=app,
    )
    settings = tmp_path / "sample.local"
    settings.write_text("".join(f"{k}={v}\n" for k, v in env.items()), encoding="utf8")
    monkeypatch.setattr(preview, "FILE", settings)
    monkeypatch.setattr(preview, "verify_local", lambda: None)
    monkeypatch.setattr(
        os,
        "environ",
        dict.fromkeys(("LOCAL_DATA_DIR", "DATABASE_DIRECT_URL", "DIRECT_DATABASE_URL"), "unused"),
    )
    monkeypatch.delitem(sys.modules, "backend.config", raising=False)
    runtime = preview.load_preview()
    assert set(runtime) == set(preview.RUNTIME)
    assert os.environ["DATABASE_URL"] == app
    assert not {"LOCAL_DATA_DIR", "DIRECT_DATABASE_URL", "DATABASE_DIRECT_URL"} & os.environ.keys()
    assert os.environ["GRID_DISABLED"] == "1"
    assert preview.load_preview(admin=True) == runtime
    assert os.environ["DIRECT_DATABASE_URL"] == admin
    assert admin not in runtime.values()


def test_report_refuses_incomplete_or_disagreeing_measurements():
    with pytest.raises(AssertionError):
        summary({"runs": []})
    rows = [
        {"mode": mode, "n": n, "digest": "same", "rounds": n, "fresh": n, "distinct": n, "out_bytes": n}
        for n in (1, 3, 5, 10)
        for mode in ("cold", "warm", "incremental")
    ]
    sample = {"hosted": [dict(x) for x in rows], "local": rows}
    sample["hosted"][-1]["digest"] = "different"
    with pytest.raises(AssertionError):
        summary({"runs": [sample] * 20})
    sample["hosted"][-1] = rows[0]
    with pytest.raises(AssertionError):
        summary({"runs": [sample] * 20})
