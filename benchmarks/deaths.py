"""Device-only full match measurement. No restricted data in saved reports."""

import hashlib
import json
import os
import subprocess
import sys
import time

from scripts.preview import ORIGIN, ROOT, load_preview


def reference_input():
    from analytics.index import Index
    from backend.config import require_starter

    require_starter()
    idx = Index(rev="af2355877299e99b27e247951415e6fb5a40fc82")
    sid = idx.candidates("Cloud9")[0]
    return idx, sid, str(idx.store.path(idx.events[sid]))


def reference_digest(idx, sid):
    from analytics.components import Planner
    from analytics.replay import build

    d = Planner(idx).materialize(sid, ["frames", "facts", "quality", "results"])
    h = hashlib.sha256()
    for g in idx.games[sid]:
        gid = g["game_id"]
        for n, frames in d["frames"][gid].items():
            for e in build(frames, d["facts"][gid][n])["events"]:
                h.update(signature(gid, n, e).encode())
    return h.hexdigest()


def signature(gid, n, e):
    def field(row, k):
        v = row.get(k)
        if not v:
            return None
        value = v[0]
        if isinstance(value, list):
            value = [int(x) if x == int(x) else x for x in value]
        return [value, v[2]]

    players = [
        [pid, *[field(row, k) for k in ("alive", "position", "currentHealth", "currentArmor")]]
        for pid, row in sorted(e["lanes"].items())
    ]
    return (
        json.dumps(
            [
                gid,
                int(n),
                e["eventId"],
                e["tickNs"],
                e["precisionNs"],
                e["sequence"],
                e["ordinal"],
                e["type"],
                players,
            ],
            separators=(",", ":"),
            ensure_ascii=False,
        )
        + "\n"
    )


def browser(local, reference, path):
    from scripts.preview import protection

    # Resolve both test files under the private local policy before switching environments.
    second = (
        subprocess.check_output(
            [
                sys.executable,
                "-B",
                "-c",
                "from benchmarks.device import reference_input;i=reference_input()[0];print(i.candidates('Cloud9')[1])",
            ]
        )
        .decode()
        .strip()
    )
    if not local:
        load_preview()
    names = [
        "PATH",
        "SYSTEMROOT",
        "LOCALAPPDATA",
        "APPDATA",
        "USERPROFILE",
        "PROGRAMFILES",
        "PROGRAMFILES(X86)",
        "PROGRAMDATA",
        "TEMP",
        "TMP",
        "COMSPEC",
        "HOMEDRIVE",
        "HOMEPATH",
        "WINDIR",
        "PATHEXT",
    ]
    env = {k: v for k, v in os.environ.items() if k.upper() in names}
    if not local:
        env.update(
            MATCH_PREVIEW_CODE=os.environ["MATCH_PREVIEW_CODE"],
            MATCH_PREVIEW_ORIGIN=ORIGIN,
            MATCH_PREVIEW_PROTECTION=protection(),
        )
    env.update(REFERENCE_SERIES=reference, REFERENCE_FILE=path, SECOND_SERIES=second)
    import psutil

    process = subprocess.Popen(
        ["node", "frontend/phase4-deaths.mjs"] + (["local"] if local else []),
        env=env,
        stdout=subprocess.PIPE,
    )
    root = psutil.Process(process.pid)
    peak = 0
    samples = {}
    started = time.monotonic()
    while process.poll() is None:
        if time.monotonic() - started > 220:
            process.kill()
            raise TimeoutError()
        rss = 0
        for child in [root, *root.children(recursive=True)]:
            try:
                stat = child.cpu_times()
                samples[child.pid] = stat.user + stat.system
                rss += child.memory_info().rss
            except psutil.Error:
                continue
        peak = max(peak, rss)
        time.sleep(0.25)
    assert process.returncode == 0
    data = json.loads(process.communicate()[0])
    return dict(data, processTreeRss=peak, processTreeCpu=round(sum(samples.values()), 3))


if __name__ == "__main__":
    tag = sys.argv[1]
    assert tag in ("local", "preview")
    if tag == "local":
        idx, sid, path = reference_input()
    else:
        # Resolve private test inputs in an isolated local process before Preview setup.
        with subprocess.Popen(
            [
                sys.executable,
                "-B",
                "-c",
                "from benchmarks.device import reference_input; import json;print(json.dumps(reference_input()[1:]))",
            ],
            stdout=subprocess.PIPE,
        ) as child:
            sid, path = json.loads(child.communicate()[0])
            assert child.returncode == 0
    data = browser(tag == "local", sid, path)
    if tag == "local":
        data["independent"] = reference_digest(idx, sid)
    out = ROOT / "benchmarks" / f"deaths-{tag}-{time.time_ns()}.json"
    with out.open("x") as f:
        json.dump(data, f)
    print(out.name, {k: v for k, v in data.items() if k not in ("digest", "independent")})
    if tag == "local":
        assert data["independent"] == data["digest"]
