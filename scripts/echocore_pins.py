"""Check both sides of each EchoCore transition before evaluating historical evidence."""

import json
from pathlib import Path

from scripts.validate import require

PIN = "aefc0ddb4e4d81677b228440a271bc5187249c9489daae0d2acc37ba3936f21a"


ENTRY_PIN = "dc6a19eab0990a862a74ce1fe0203126427a9f9681de08570bd6aa6537668cf8"


ACTIVITY_PIN = "497fe0e1ccc6ec637f3cd67f158eb5b6660f76c6b906a7f01be7926d54383edb"


SELECTION_PIN = "c5e36425c29782416914e069ecb5ca35478f2b85100dc90ac2e99c25683c9db5"


REPLAY_PIN = "2f468fa1a5a608c6b988172c94c8ebe2d4066dd496621fbc0fe7d477205aa2cf"


SPATIAL_PIN = "944ca56a714d8a98d73d274596c7840701d70e5d00ab14dcec0c9f0feb14edbe"


GITIGNORE_PIN = "9492bc24a19ecdb66d1616bd65dbf8769e883b0c2f68275164c0150aebbb65d7"


CORRECTION_PIN = "3e3e8174e724d2a4418fdf61b435897c4375285774e43773ab65f0fcbc22c1b3"


POST_C8_PIN = "d01b27f923f2f8fb11ff9be06478ab6e435c72286b629f4778c37ac9366b6c55"


def checked_predecessor():
    from scripts.revision import sha

    overlay = Path("docs/echocore/3.2/changes-001.json")
    require(sha(overlay) == PIN, "EC-01 change record drift")
    latest = overlay.with_name("changes-002.json")
    require(sha(latest) == ENTRY_PIN, "EC-02 change record drift")
    ledger = overlay.with_name("changes-004.json")
    require(sha(ledger) == ACTIVITY_PIN, "EC-04 change record drift")
    update = overlay.with_name("changes-003.json")
    require(sha(update) == SELECTION_PIN, "EC-03 change record drift")
    final = overlay.with_name("changes-006.json")
    require(sha(final) == REPLAY_PIN, "EC-06 change record drift")
    current = overlay.with_name("changes-007.json")
    require(sha(current) == SPATIAL_PIN, "EC-07 change record drift")
    maintenance = overlay.with_name("changes-gitignore-001.json")
    require(sha(maintenance) == GITIGNORE_PIN, "Git ignore change record drift")
    ignore = json.loads(maintenance.read_bytes())[".gitignore"]
    require(sha(".gitignore") == ignore["current"], "Git ignore input drift")

    delta = Path("docs/echocore/3.3/changes-c8-001.json")
    require(sha(delta) == CORRECTION_PIN, "Correction record drift")
    post = delta.with_name("changes-post-c8-001.json")
    require(sha(post) == POST_C8_PIN, "Post-C8 record drift")
    updates = json.loads(post.read_bytes())
    for name, change in updates.items():
        require(sha(name) == change["current"], "Post-C8 input drift " + name)

    def c8(path):
        name = Path(path).as_posix()
        return updates[name]["prior"] if name in updates else sha(path)

    corrections = json.loads(delta.read_bytes())
    for name, change in corrections.items():
        if change["current"] is None:
            require(not Path(name).exists() and change["prior"], "Retired input " + name)
        else:
            require(c8(name) == change["current"], "3.3 input drift " + name)

    def ec07(path):
        name = Path(path).as_posix()
        if name in corrections:
            return corrections[name]["prior"]
        if Path(path).as_posix() == ".gitignore":
            return ignore["prior"]
        return c8(path)

    spatial = json.loads(current.read_bytes())
    for name, entry in spatial.items():
        require(ec07(name) == entry["current"], "EC-07 input drift " + name)

    def ec06(path):
        name = Path(path).as_posix()
        if name in spatial:
            return spatial[name]["prior"]
        return ec07(path)

    replay = json.loads(final.read_bytes())
    for name, entry in replay.items():
        require(ec06(name) == entry["current"], "EC-06 input drift " + name)

    def ec03(path):
        name = Path(path).as_posix()
        if name in replay:
            return replay[name]["prior"]
        return ec06(path)

    selection = json.loads(update.read_bytes())
    for name, entry in selection.items():
        require(ec03(name) == entry["current"], "EC-03 input drift " + name)

    def ec04(path):
        name = Path(path).as_posix()
        if name in selection:
            return selection[name]["prior"]
        return ec03(path)

    activity = json.loads(ledger.read_bytes())
    for name, entry in activity.items():
        require(ec04(name) == entry["current"], "EC-04 input drift " + name)

    def ec02(path):
        name = Path(path).as_posix()
        if name in activity:
            return activity[name]["prior"]
        return ec04(path)

    entry_changes = json.loads(latest.read_bytes())
    for name, entry in entry_changes.items():
        require(ec02(name) == entry["current"], "EC-02 input drift " + name)

    def ec01(path):
        name = Path(path).as_posix()
        if name in entry_changes:
            return entry_changes[name]["prior"]
        return ec02(path)

    changes = json.loads(overlay.read_bytes())
    for name, entry in changes.items():
        require(ec01(name) == entry["current"], "EC-01 input drift " + name)

    def prior(path):
        name = Path(path).as_posix()
        if name in changes:
            return changes[name]["prior"]
        return ec01(path)

    return prior
