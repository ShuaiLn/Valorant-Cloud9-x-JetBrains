"""Offline independent checks for the source scope and permitted Preview evidence."""

import json
from collections import Counter
from pathlib import Path
from zipfile import ZipFile

from analytics.cohort import ROOT, authorize, load
from analytics.coverage_study import RECORD, RESERVE
from analytics.prefixes import INPUT
from analytics.stream import unpack
from backend.forecast import TASKS, adapt
from backend.fusion import digest
from benchmarks.expanded import REG
from benchmarks.life_motion import NAME as LIFE
from benchmarks.map_calibration import KEY
from benchmarks.notification_delivery import REPORT
from benchmarks.sequence_order import VERSION
from scripts.phase7_supplement import CAPTURE
from scripts.revision import sha


def evidence():
    authorize()
    directory = ROOT.parent
    capture = directory / "benchmarks" / "hosted-phase7-1797397243489677000.json"
    assert sha(capture) == CAPTURE
    hosted = json.loads(capture.read_bytes())
    assert hosted["cards"] == len(TASKS) and hosted["browser"] and hosted["revoked"]
    assert not hosted["generation"]
    trial = unpack(directory / "benchmarks" / (REPORT + ".pack"))
    assert (
        trial["revocation"] and trial["reconnect"] and not trial["duplicates"] and not trial["realtime"]
    )
    assert trial["immediate"]["bytes"] == trial["timed"]["bytes"]
    src = directory / "checkpoints" / "PHASE-7-STUDY-002.zip"
    with ZipFile(src) as z:

        def old(name):
            return z.read(name).decode().replace("\r\n", "\n")

        for name in (
            "backend/auth.py",
            "backend/updates.py",
            "backend/jobs.py",
            "frontend/src/Activity.tsx",
            "frontend/src/Access.tsx",
            "frontend/src/Shell.tsx",
            "frontend/src/api.ts",
        ):
            assert old(name) == Path(name).read_text("utf8")
        for name, start, end in (
            ("backend/lab.py", "def local_data", "    from analytics.cohort import load\n"),
            ("backend/lab.py", '@router.get("/models/', '@router.get("/maps/'),
            ("frontend/src/Lab.tsx", "function Evidence(", "function Playback("),
        ):
            start_text = old(name).split(start, 1)[1]
            current = Path(name).read_text("utf8").split(start, 1)[1]
            assert start_text.split(end, 1)[0] == current.split(end, 1)[0]
        denial = 'if not registry:\n        return [card(t, reason="Local participant evaluation only") for t in TASKS]'
        assert denial in old("backend/lab.py") and denial in Path("backend/lab.py").read_text("utf8")
    d = load(INPUT)
    audit = load(RECORD)
    assert audit["input"] == digest(d) == load(REG + "-frozen")["signature"]["inputs"]
    assert len(set(sum(d["split"], []))) == audit["counts"]["matches"]
    assert not set(sum(d["split"], [])) & set(load(RESERVE)["verified"])
    training = [r for r in d["rows"] if r[1] == "match" and r[0] in d["split"][0]]
    teams = Counter(t for r in training for t in r[6:8])
    team = min(t for t in teams if teams[t] == max(teams.values()))
    left = [r for r in training if team not in r[6:8]]
    removed = [r for r in training if team in r[6:8]]
    assert all(team not in r[6:8] for r in left) and len(left) + len(removed) == len(training)
    rate = sum(r[-1] for r in left) / len(left)
    prior = [1 - rate, rate]
    actual = [int(r[6] == team) == bool(r[-1]) for r in removed]
    checks = []
    for count in (len(actual), 3, 1, 0):
        local = sum(actual[:count]) / count if count else 0
        mass = adapt(prior, [1 - local, local], count, 10, True)
        assert abs(mass[1] - (rate * 10 + local * count) / (10 + count)) < 1e-12
        if not count:
            assert mass == prior
        checks.append(count)
    print("Independent training history thinning", len(left), checks)
    v = load(VERSION)
    frozen = load(VERSION + "-frozen")
    assert not set(frozen["test"]) & (set(d["events"]) | set(load("phase7-ability-3-reservation")))
    assert not v["release"] and not load(LIFE)["release"] and not load(KEY)["release"]
    print("New order sample", len(frozen["train"]), len(frozen["dev"]), v["count"])
    print("T5", audit["priorT5"]["intervals"])
    print("Source, permissions, update paths and held-out partitions verified")


if __name__ == "__main__":
    evidence()
