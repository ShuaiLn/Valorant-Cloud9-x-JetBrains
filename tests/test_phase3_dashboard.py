from backend import dashboard as d
from backend.auth import issue, transaction
from backend.scopes import Selection, resolve


def test_weighted_rates_missing_and_conflicts(monkeypatch):
    rows = [{"coverage": {"features": {}}, "id": str(i)} for i in range(3)]
    rows[2]["coverage"]["conflicts"] = ["score"]

    def project(m, *args):
        won, total = [(13, 20), (5, 18)][int(m["id"])]
        return (
            ["a", "b"],
            won == 13,
            [("A", won == 13, [(n, n < won, None) for n in range(total)], [])],
            [("p", "P", 1, 0)],
        )

    monkeypatch.setattr(d, "project", project)
    team = d.summarize("a", rows, {}, "b")
    assert team["rates"]["Rounds"] == d.rate(18, 38)
    assert team["players"][0]["kd"] is None and team["rates"]["Attack"]["percent"] is None
    assert len(team["meetings"]) == 2 and team["evidence"][2]["result"] == "Conflicting Evidence"
    assert d.regular_side("defender", 1) == "Defense" and d.regular_side("defender", 13) == "Attack"
    assert d.regular_side("attacker", 25) is None


def test_real_dashboard():
    from backend.history import directory

    owner = issue()[0]
    try:
        for teams, n in [(["vct:LOUD", "vct:Team Vitality"], 5), ([directory().resolve("Cloud9")], 1)]:
            scope = resolve(Selection(teams=teams, modules=["Results"], n=n), owner)
            result = d.dashboard(scope["id"], owner)
            first = result["teams"][0]
            assert first["rates"]["Rounds"]["total"] > 0
            assert first["rates"]["Series"]["total"] == (3 if n == 5 else 1)
            if n == 5:
                assert result["teams"][1]["rates"]["Series"]["total"] == 5
                assert len(first["meetings"]) == 2
            else:
                assert first["players"] and first["loadout"]["rounds"] > 0
    finally:
        with transaction() as db:
            db.execute("DELETE FROM private.codes WHERE id=%s", (owner,))
