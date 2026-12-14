from backend.advanced import plan, vct
from backend.auth import issue, transaction
from backend.scopes import Selection, candidates, resolve
from backend.scouting import DirectoryRequest, choices


def test_starter_selection_filters():
    from backend.history import directory

    idx = directory()
    team = idx.resolve("Cloud9")
    match = idx.candidates(team)[0]
    game = idx.games[match][0]
    info = choices(DirectoryRequest(team=team, series=match))
    player = next(p for p in info["players"] if p["game"] == game["game_id"] and p["status"] == "active")
    q = Selection(
        teams=[team],
        player=player["name"],
        agent=player["agent"],
        composition=player["agent"],
        region="Americas",
        game=game["game_id"],
        patch=game["patch"],
    )
    assert [r["id"] for r in candidates(q, team)] == [match]
    assert not candidates(q.model_copy(update={"region": "missing region"}), team)


def test_vct_frozen_map_projection():
    team = "vct:LOUD"
    first = choices(DirectoryRequest(team=team))["matches"][0]
    game = first["maps"][0]
    owner = issue()[0]
    try:
        scope = resolve(
            Selection(teams=[team], exact=first["id"], game=game["id"], modules=["Results"]), owner
        )
        steps = plan(scope["id"], owner)
        assert len(steps) == 1
        assert [g["map"] for g in vct(steps[0])["maps"]] == [game["name"]]
        q = Selection(teams=[team], game=game["id"], exact=first["id"])
        assert (
            sum(len(candidates(q.model_copy(update={"side": s}), team)) for s in ("attack", "defense"))
            == 1
        )
        assert not candidates(q.model_copy(update={"equipment": "not observed"}), team)
    finally:
        with transaction() as db:
            db.execute("DELETE FROM private.codes WHERE id=%s", (owner,))
