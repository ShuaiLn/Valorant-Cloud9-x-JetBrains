"""Offline supplementary boundaries. Historical tests stay byte-identical."""

import pytest

from analytics.movement import density
from analytics.profiles import sample_grid
from backend.scopes import options, reference_rosters


def test_same_signed_raw_cells_across_layers():
    coordinates = [-200.1, -200, -0.1, 0.0, 199.9, 200, 500.001]
    rows = [
        {"xy": [x, -0.1], "point": None, "id": "p", "roundId": 1, "eventId": str(i)}
        for i, x in enumerate(coordinates)
    ]
    observed = density([{"bins": [(r, 250_000_000) for r in rows]}])
    actions = sample_grid(rows, "xy", "Recorded events")
    assert actions["unit"] == observed["rawUnit"] == 200
    expected = {(-400, -200): 1, (-200, -200): 2, (0, -200): 2, (200, -200): 1, (400, -200): 1}
    assert {(c["x"], c["y"]): c["n"] for c in actions["cells"]} == expected
    assert {(c["x"], c["y"]): c["seconds"] * 4 for c in observed["rawCells"]} == expected
    assert sum(c["fraction"] for c in observed["rawCells"]) == pytest.approx(1)
    assert observed["mappedSeconds"] == 0
    assert not observed["cells"]


def test_no_grid_metadata_required_for_preset_fallback():
    data = options(None, presets=True)
    assert not data["teams"]
    assert data["presets"]["Heatmaps"] == ["positions"]
    assert "snapshots" in data["presets"]["Death Analysis"]


def test_restricted_projection_has_no_fabricated_rosters(monkeypatch):
    from backend import scopes

    class Hosted:
        local = False

    monkeypatch.setattr(scopes, "settings", Hosted())
    limited = {"payload": [{"id": "12", "teams": ["A", "B"]}]}
    assert reference_rosters(limited) == {}
    limited["payload"][0]["rosters"] = [["one"], ["two"]]
    assert reference_rosters(limited) == {"12": [["one"], ["two"]]}
