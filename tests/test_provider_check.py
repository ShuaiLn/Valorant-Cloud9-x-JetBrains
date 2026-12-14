import json
from decimal import Decimal

import httpx
import pytest

from analytics import feeds
from backend.providers import Cito, Grid, Unavailable
from scripts.provider_check import MODEL, openai_check, video


@pytest.fixture
def isolated(tmp_path, monkeypatch):
    (tmp_path / "metadata").mkdir()
    monkeypatch.setattr("backend.providers.settings.root", tmp_path)
    monkeypatch.setattr("backend.providers.reserve", lambda _: None)
    monkeypatch.setattr("backend.providers.report", lambda *a, **kw: None)
    for key in ("GRID_API_KEY", "CITO_API_KEY", "YOUTUBE_API_KEY", "OPENAI_API_KEY"):
        monkeypatch.setenv(key, "private-canary-value")


def test_current_fallback_and_live_refresh(isolated, monkeypatch):
    states = iter((False, True))

    def handler(req):
        if "central-data" in req.url.path:
            assert "since:String!" in json.loads(req.content)["query"]
            return httpx.Response(403)
        if "series-state" in req.url.path:
            return httpx.Response(
                200, json={"data": {"seriesState": {"finished": next(states), "teams": []}}}
            )
        if req.url.path.endswith("/results"):
            assert req.url.params["include_games"] == "false"
            return httpx.Response(
                200,
                json={
                    "data": {"matches": [{"id": "m", "starts_at": "2026-12-01T00:00:00Z"}]},
                    "meta": {"has_more": False},
                },
            )
        game = {
            "map": "A",
            "players": [{"team_side": "team2", "handle": "P", "player_id": "x", "kills": 5}],
        }
        match = {
            "id": "m",
            "status": "Completed",
            "teams": {"team1_id": "1", "team1_name": "A", "team2_id": "2", "team2_name": "B"},
            "score": {"team1": 0, "team2": 2},
            "games": [game, game],
            "event_name": "Event",
        }
        return httpx.Response(200, json={"data": {"match": match}})

    transport = httpx.MockTransport(handler)
    grid = Grid(transport)
    with pytest.raises(Unavailable, match="Access Denied"):
        list(grid.recent())
    assert not grid.state("2")["finished"]
    assert grid.state("2")["finished"] and grid.state("2")["finished"]
    monkeypatch.setattr(feeds, "Grid", lambda: grid)
    monkeypatch.setattr(feeds, "Cito", lambda: Cito(transport))
    (row,) = feeds.current()
    assert row["event"] == "Event" and row["source"] == "Cito" and not row["official"]
    assert row["teams"][1]["score"] == 2
    assert row["teams"][1]["players"] == [{"id": "x", "name": "P", "kills": None, "deaths": None}]


def test_flat_resources(isolated):
    def handler(req):
        return httpx.Response(
            200,
            json={
                "data": {
                    "player_id": "p",
                    "handle": "P",
                    "real_name": "private",
                    "team_id": "a",
                    "name": "A",
                    "team": {"name": "other"},
                    "roster": [],
                }
            },
        )

    cito = Cito(httpx.MockTransport(handler))
    assert cito.details("teams", "a")["name"] == "A"
    player = cito.details("players", "p")
    assert "real_name" not in player and player["handle"] == "P"


def test_video_candidates(isolated):
    def handler(req):
        assert req.headers["X-Goog-Api-Key"] not in str(req.url)
        if req.url.path.endswith("/search"):
            return httpx.Response(200, json={"items": [{"id": {"videoId": "v"}}] * 2})
        assert req.url.params["id"] == "v"
        return httpx.Response(
            200,
            json={
                "items": [
                    {
                        "snippet": {
                            "title": "EDG vs. TH - VALORANT Champions Seoul - Grand Final",
                            "channelTitle": "VALORANT Champions Tour",
                            "publishedAt": "2024-08-25T12:00:00Z",
                        },
                        "status": {"privacyStatus": "public", "embeddable": False},
                    }
                ]
            },
        )

    with httpx.Client(transport=httpx.MockTransport(handler)) as client:
        assert video(client) == {"unique": 1, "metadata": 1, "candidates": 1, "embed_candidates": 0}


@pytest.mark.parametrize("status", [200, 401, 429, 503])
def test_one_synthetic_request(isolated, tmp_path, status):
    marker = tmp_path / "reservation"
    calls = []

    def handler(req):
        assert req.url.host == "api.openai.com"
        if req.url.path.endswith("/models"):
            return httpx.Response(200, json={"data": [{"id": MODEL}, {"id": "nonpublic"}]})
        calls.append(req)
        assert marker.exists()
        payload = json.loads(req.content)
        assert payload["input"] == "Return the boolean true for ok."
        assert payload["model"] == MODEL and payload["max_output_tokens"] == 32
        assert payload["store"] is False and payload["text"]["format"]["strict"]
        return httpx.Response(
            status,
            json={
                "status": "completed",
                "usage": {"input_tokens": 34, "output_tokens": 12, "total_tokens": 46},
                "output": [{"content": [{"type": "output_text", "text": '{"ok":true}'}]}],
            },
        )

    with httpx.Client(transport=httpx.MockTransport(handler)) as client:
        assert openai_check(client, "models", None, marker) == {"visible_candidates": [MODEL]}
        with pytest.raises(PermissionError):
            openai_check(client, "structured", None, marker)
        assert not calls and not marker.exists()
        if status == 200:
            result = openai_check(client, "structured", "0.01", marker)
            assert result["structured"] and Decimal(result["estimated_usd"]) == Decimal("0.0000218")
        else:
            with pytest.raises(httpx.HTTPStatusError):
                openai_check(client, "structured", "0.01", marker)
        with pytest.raises(FileExistsError):
            openai_check(client, "structured", "0.01", marker)
        assert len(calls) == 1
