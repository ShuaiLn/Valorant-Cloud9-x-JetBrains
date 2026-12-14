import pytest

from backend.config import Settings
from backend.preview_metrics import compare
from scripts.preview import ORIGIN, POOL, PROJECT, validate_url


def test_preview_role_and_origin(monkeypatch):
    app = f"postgresql://match_app.{PROJECT}:example@{POOL}:6543/postgres?sslmode=require"
    admin = f"postgresql://postgres.{PROJECT}:example@{POOL}:5432/postgres?sslmode=require"
    assert validate_url(app).port == 6543 and validate_url(admin, True).port == 5432
    for bad in [
        app.replace(PROJECT, "unrelated"),
        app.replace(POOL, "example.org"),
        admin,
        app.replace("6543", "5432"),
        app.replace("/postgres", "/other"),
    ]:
        with pytest.raises(ValueError):
            validate_url(bad)
    monkeypatch.setenv("VERCEL", "1")
    monkeypatch.setenv("VERCEL_ENV", "preview")
    monkeypatch.setenv("APP_ENV", "preview")
    monkeypatch.setenv("DATABASE_URL", app)
    monkeypatch.setenv("APP_BASE_URL", ORIGIN)
    for key in ("DIRECT_DATABASE_URL", "DATABASE_DIRECT_URL"):
        monkeypatch.delenv(key, raising=False)
    assert not Settings().local
    for key, value in [
        ("VERCEL_ENV", "production"),
        ("APP_ENV", "local"),
        ("DATABASE_URL", admin),
        ("DATABASE_URL", app.split("?")[0]),
        ("DIRECT_DATABASE_URL", admin),
        ("DATABASE_DIRECT_URL", admin),
    ]:
        with monkeypatch.context() as m:
            m.setenv(key, value)
            with pytest.raises(RuntimeError):
                Settings()


def test_real_paired_comparison():
    from scripts.reference import paired_sample

    source = paired_sample()
    results = compare(source)
    previous = 0
    for n in (1, 3, 5, 10):
        cold, warm, increment = [x for x in results if x["n"] == n]
        assert cold["digest"] == warm["digest"] == increment["digest"]
        assert cold["fresh"] == cold["distinct"] and warm["fresh"] == 0
        assert increment["fresh"] == cold["distinct"] - previous
        assert cold["rounds"] > 0 and cold["out_bytes"] > 0
        previous = cold["distinct"]
