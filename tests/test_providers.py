import httpx
import pytest

from analytics.feeds import Reference, exports
from backend.providers import Assets, Cito, Grid, Unavailable, status


@pytest.fixture
def mock(monkeypatch, tmp_path):
    from backend.config import settings

    (tmp_path / "metadata").mkdir()
    monkeypatch.setattr(settings, "root", tmp_path)
    monkeypatch.setattr("backend.providers.time.sleep", lambda _: None)
    monkeypatch.setenv("GRID_API_KEY", "fixture-opaque-value")
    monkeypatch.setenv("CITO_API_KEY", "fixture-opaque-value")
    # Isolate database counters and avoid touching real provider status.
    monkeypatch.setattr("backend.providers.reserve", lambda _: None)
    seen = []
    monkeypatch.setattr("backend.providers.report", lambda *a, **kw: seen.append(a))
    return seen


def test_display_and_disabled(monkeypatch):
    monkeypatch.delenv("GRID_API_KEY", raising=False)
    with pytest.raises(Unavailable, match="Unconfigured"):
        list(Grid().recent())
    monkeypatch.setenv("CITO_API_KEY", "opaque-private")
    rows = status()
    assert rows[0]["health"] == "Unconfigured" and "opaque-private" not in str(rows)
    assert all("availability" in r for r in rows)


@pytest.mark.parametrize(
    ("code", "label", "count"),
    [
        (401, "Authentication Failed", 1),
        (429, "Rate Limited", 1),
        (200, "Schema Changed", 1),
        (0, "Unavailable", 3),
    ],
)
def test_sanitized(mock, code, label, count):
    calls = []

    def handler(req):
        calls.append(1)
        if not code:
            raise httpx.ReadTimeout("private")
        return httpx.Response(code, headers={"retry-after": "120"}, json={"new_schema": "private"})

    with pytest.raises(Unavailable, match=label):
        list(Grid(httpx.MockTransport(handler)).recent())
    assert len(calls) == count and mock[-1][1] == label and "private" not in str(mock)


def test_paging_roster_and_fallback(mock, monkeypatch):
    def reply(req):
        assert req.headers["x-api-key"] == "fixture-opaque-value"
        if "central-data" in req.url.path:
            return httpx.Response(
                200, json={"data": {"allSeries": {"edges": [], "pageInfo": {"hasNextPage": False}}}}
            )
        if "results" in req.url.path:
            n = req.url.params["page"]
            return httpx.Response(
                200,
                json={
                    "data": [{"id": n, "starts_at": "2026-01-01T00:00:00Z"}],
                    "meta": {"has_more": n == "1"},
                },
            )
        return httpx.Response(200, json={"data": {"team": {"players": []}}})

    transport = httpx.MockTransport(reply)
    assert not list(Grid(transport).recent()) and mock[-1][2] == "Partial"
    c = Cito(transport)
    assert len(list(c.recent())) == 2 and len(list(c.recent())) == 2
    assert c.details("teams", "123") == {"players": []}
    assert len(mock) == 4


def test_export_and_patch(mock):
    assert exports("Chiro", b"Player,Kills\nx,1", "csv")["upstream"] == "VLR"
    for source in ("RIB.GG", "THESPIKE.GG"):
        assert exports(source, b'[{"team":"A","event":"E"}]', "json")["historical"]
        with pytest.raises(ValueError):
            exports(source, b'[{"missing":true}]', "json")
    a = Assets(
        httpx.MockTransport(
            lambda req: httpx.Response(200, json={"data": {"version": "1.00.1", "buildDate": "2026"}})
        )
    )
    with pytest.raises(Unavailable, match="Patch"):
        a.catalog("0.99")


def test_reference():
    vct = Reference()
    first, second = vct.matches("Cloud9", 2)
    assert first["id"] != second["id"] and first["historical"]
    assert second == vct.matches("Cloud9", 1, 1)[0]
    details = vct.statistics(first["id"])
    assert details["maps"] and details["players"] and details["rounds"]


def test_official_completed_state(mock, monkeypatch):
    from analytics import feeds

    def handler(req):
        if "central-data" in req.url.path:
            data = {
                "allSeries": {
                    "edges": [
                        {
                            "node": {
                                "id": "1",
                                "startTimeScheduled": "2026-01-01T00:00:00Z",
                                "tournament": {"name": "Event"},
                                "teams": [{"baseInfo": {"id": "1"}}, {"baseInfo": {"id": "2"}}],
                            }
                        }
                    ],
                    "pageInfo": {"hasNextPage": False},
                }
            }
        else:
            data = {
                "seriesState": {
                    "finished": True,
                    "teams": [
                        {"id": "1", "name": "A", "score": 2},
                        {"id": "2", "name": "B", "score": 0},
                    ],
                }
            }
        return httpx.Response(200, json={"data": data})

    monkeypatch.setattr(feeds, "Grid", lambda: Grid(httpx.MockTransport(handler)))
    data = feeds.current()
    assert len(data) == 1 and data[0]["official"] and not data[0]["historical"]


def test_quota_cooldown(monkeypatch):
    from backend.auth import transaction
    from backend.providers import LIMITS, reserve

    monkeypatch.setitem(LIMITS, "test_source", ("PRIVATE_FIXTURE", 1))
    with transaction() as db:
        db.execute("DELETE FROM private.data_sources WHERE name='test_source'")
    try:
        reserve("test_source")
        with pytest.raises(Unavailable, match="Rate Limited"):
            reserve("test_source")
    finally:
        with transaction() as db:
            db.execute("DELETE FROM private.data_sources WHERE name='test_source'")
