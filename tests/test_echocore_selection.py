"""Offline checks against source order, real frozen scopes and adversarial criteria."""

from datetime import datetime, timedelta
from uuid import uuid4

import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient
from pydantic import ValidationError

from backend.app import app
from backend.config import settings
from backend.history import directory
from backend.scopes import Selection, candidates, frozen, resolve, vct_rows
from backend.selection import Criteria, membership, page, prepare, preview
from benchmarks.integration import temporary


def request(teams, relationship, **kwargs):
    return Selection(
        teams=teams,
        relationship=relationship,
        cohorts=dict.fromkeys(teams, kwargs),
        modules=["Results"],
        search_id=uuid4(),
    )


def freeze(q, owner):
    q.revision = preview(q)["revision"]
    data = resolve(q, owner)
    assert resolve(q, owner) == frozen(q.search_id, owner) == data
    return data


@pytest.mark.parametrize("n", [1, 100, 101, 500])
def test_requested_size_against_actual_history(n):
    idx = directory()
    team = max(idx.by_team, key=lambda k: len(idx.by_team[k]))
    original = candidates(Selection(teams=[team], n=min(n, 100)), team)
    expected = sorted(
        idx.candidates(team),
        key=lambda k: (datetime.fromisoformat(idx.series[k]["scheduled_start"]), k),
        reverse=True,
    )[:n]
    q = request([team], "opponent", recent=n)
    with temporary("project", True) as (owner, _):
        result = freeze(q, owner)["teams"][team]["modules"]["Results"]
    assert [x["id"] for x in original[:n]] == expected == [x["id"] for x in result["selected"]]
    assert result["requested"] == n and not result["used"]["downloadBytes"]
    if n > 100:
        with pytest.raises(ValidationError):
            Selection(teams=[team], n=n)


def test_utc_boundaries_and_exact_order():
    row = vct_rows()[0]
    team = "vct:" + row["names"][0]
    day = row["start"][:10]
    end = (datetime.fromisoformat(day) + timedelta(days=1)).date().isoformat()
    legacy = candidates(Selection(teams=[team], start=day, end=day), team)
    q = request([team], "opponent", recent=5, startAt=day + "T00:00:00Z", endAt=end + "T00:00:00Z")

    def compatible(q):
        return [
            {k: v for k, v in r.items() if k not in {"indexed", "maps", "participants"}}
            for r in prepare(q)[0][team][1]
        ]

    assert compatible(q) == legacy
    cutoff = datetime.fromisoformat(row["start"]).isoformat().replace("+00:00", "Z")
    assert row not in compatible(request([team], "opponent", recent=5, endAt=cutoff))
    assert row in compatible(request([team], "opponent", recent=5, startAt=cutoff))
    idx = directory()
    team = max(idx.by_team, key=lambda k: len(idx.by_team[k]))
    ids = list(reversed(idx.candidates(team)[:3]))
    game = idx.games[ids[0]][0]["game_id"]
    for series in (ids, None):
        q = request([team], "opponent", seriesIds=series, instances={ids[0]: [game]})
        rows = prepare(q)[0][team][1]
        assert [r["id"] for r in rows] == (series or [ids[0]])
        assert rows[0]["games"] == [game]
        assert all(len(r["games"]) == len(idx.games[r["id"]]) for r in rows[1:])
    with pytest.raises(HTTPException):
        prepare(request([team], "opponent", instances={ids[1]: [game]}))


@pytest.mark.parametrize(
    "invalid",
    [
        {"recent": 0},
        {"recent": 501},
        {"recent": 1.5},
        {"recent": True},
        {"recent": 1, "startAt": "2026-02-30T00:00:00Z"},
        {"recent": 1, "endAt": "2026-02-01"},
        {"recent": 1, "startAt": "2026-02-01T00:00:00Z", "endAt": "2026-02-01T00:00:00Z"},
        {"seriesIds": []},
        {"seriesIds": ["1", "1"]},
        {"instances": {"a": []}},
        {"instances": {"a": ["1", "1"]}},
        {"recent": 1, "seriesIds": ["1"]},
        {"seriesIds": ["a"], "instances": {"b": ["1"]}},
    ],
)
def test_invalid_membership(invalid):
    with pytest.raises(ValidationError):
        Criteria(**invalid)


def test_real_direct_independent_and_incomplete():
    idx = directory()
    team = max(idx.by_team, key=lambda k: len(idx.by_team[k]))
    first = idx.candidates(team)[0]
    teams = [t["id"] for t in idx.record(first)["teams"]]
    with temporary("project", True) as (owner, _), temporary("summary", True) as (other, _):
        q = request(teams, "direct", recent=100)
        result = freeze(q, owner)
        common = set.intersection(*(set(idx.candidates(t)) for t in teams))
        for t in teams:
            entries = result["teams"][t]["modules"]["Results"]["selected"]
            assert [e["id"] for e in entries] == [k for k in idx.candidates(t) if k in common]
            for e in entries:
                game = idx.games[e["id"]][0]
                assert e["maps"][0]["names"] == [game["team1_name"], game["team2_name"]]
                assert e["maps"][0]["score"] == " – ".join([game["team1_score"], game["team2_score"]])
        with pytest.raises(HTTPException):
            frozen(q.search_id, other)
        with pytest.raises(HTTPException):
            resolve(q.model_copy(update={"revision": "stale"}), owner)
        data = membership(result, owner, None, 100, None)
        collected = []
        cursor = None
        while True:
            part = membership(result, owner, cursor, 1, None)
            collected.extend(part["members"])
            cursor = part["nextCursor"]
            if not cursor:
                break
        assert collected == data["members"] and {r["team"] for r in collected} == set(teams)
        independent = request(teams, "independent", recent=3)
        independent.cohorts[teams[1]] = Criteria(recent=1)
        result = freeze(independent, owner)
        for t, n in zip(teams, [3, 1], strict=True):
            assert [
                r["id"] for r in result["teams"][t]["modules"]["Results"]["selected"]
            ] == idx.candidates(t)[:n]
        incomplete = next(
            row for row in vct_rows() if row["coverage"]["features"].get("players") != "Available"
        )
        q = request(["vct:" + incomplete["names"][0]], "opponent", seriesIds=[incomplete["id"]])
        q.modules = ["Player Statistics"]
        selected = freeze(q, owner)["teams"][q.teams[0]]["modules"]["Player Statistics"]["selected"]
        assert selected[0]["id"] == incomplete["id"] and selected[0]["missing"]


def test_cursor_and_grant():
    with (
        temporary("summary") as code,
        TestClient(app, base_url="https://localhost/api/v1/", headers={"Origin": settings.origin}) as c,
    ):
        assert c.post("auth/access-code", json={"code": code}).is_success
        first = c.get("selection/directory?limit=1").json()
        assert first["nextCursor"]
        second = c.get("selection/directory?limit=1&cursor=" + first["nextCursor"]).json()
        assert first["teams"][0]["id"] != second["teams"][0]["id"]
        assert c.get("selection/directory?cursor=invalid").status_code == 409
        assert c.get("selection/directory?limit=101").status_code == 422
        assert (
            c.post(
                "scouting/matches", json={"team": next(iter(directory().by_team)), "limit": 1}
            ).status_code
            == 403
        )
    items = list(range(501))
    _, token, _ = page(items, "one", "A", None, 100)
    for args in [(items, "two", "A"), (items, "one", "B"), (items[:-1], "one", "A")]:
        with pytest.raises(HTTPException):
            page(*args, token)


def test_session_binding_and_exact_retry():
    with temporary("summary") as code:

        def client():
            c = TestClient(
                app, base_url="https://localhost/api/v1/", headers={"Origin": settings.origin}
            )
            assert c.post("auth/access-code", json={"code": code}).is_success
            return c

        with client() as first, client() as second:
            names = ["vct:" + n for n in vct_rows()[0]["names"]]
            q = request(names, "direct", recent=1).model_dump(mode="json")
            view = first.post("selection/preview", json=q)
            assert view.status_code == 200
            q["revision"] = view.json()["revision"]
            response = first.post("scopes/resolve", json=q)
            assert response.status_code == 200
            assert first.post("scopes/resolve", json=q).json() == response.json()
            path = "scopes/" + response.json()["id"]
            assert first.get(path).status_code == 200
            assert second.get(path).status_code == 404
            assert second.post("scopes/resolve", json=q).status_code == 404
            assert second.get(path + "/members", params={"revision": q["revision"]}).status_code == 404
            assert first.get(path + "/members", params={"revision": "changed"}).status_code == 409
            assert first.post("auth/logout", json={}).is_success
            assert first.get(path).status_code == 401


def test_direct_failure_stays_empty_and_day_intersection():
    q = request(["vct:LOUD", "vct:Team Vitality"], "direct", recent=1)
    q.cohorts[q.teams[0]].endAt = "2000-01-01T00:00:00Z"
    assert all(not group["Results"]["selected"] for group in preview(q)["samples"].values())
    q.cohorts[q.teams[0]].recent = 2
    with pytest.raises(ValidationError):
        Selection.model_validate(q.model_dump())
