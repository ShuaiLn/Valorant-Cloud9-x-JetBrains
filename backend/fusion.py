"""Evidence is keyed by source ID. A display label alone is never an identity."""

from collections import defaultdict
from datetime import UTC, datetime
from hashlib import sha256
from unicodedata import normalize

import orjson
from fastapi import APIRouter, HTTPException
from psycopg.types.json import Jsonb

from .auth import transaction
from .config import require_starter, settings

router = APIRouter()


def norm(label):
    return " ".join(normalize("NFKC", label).casefold().split())


def instant(value):
    d = datetime.fromisoformat(value)
    if d.tzinfo is None:
        raise ValueError("Missing time zone")
    return d.astimezone(UTC).isoformat()


def digest(obj):
    return sha256(orjson.dumps(obj, option=orjson.OPT_SORT_KEYS)).hexdigest()


def comparable(field, value):
    if field == "patch" and isinstance(value, str):
        token = value.strip().removeprefix("Patch ")
        major, _, minor = token.partition(".")
        if major.isdecimal() and minor in ("0", "00"):
            return major + ".00"
        return token
    return value


def align(primary, other):
    # Ordered map identities plus match time and two independent roster checks.
    if (
        instant(primary["start"]) != instant(other["start"])
        or len(primary["teams"]) != 2
        or len(other["teams"]) != 2
    ):
        return None
    if not primary["maps"] or [norm(m) for m in primary["maps"]] != [norm(m) for m in other["maps"]]:
        return None
    order = []
    for team in primary["teams"]:
        roster = {norm(p["name"]) for p in team["players"] if p["name"]}
        matches = []
        for n, candidate in enumerate(other["teams"]):
            common = roster & {norm(p["name"]) for p in candidate["players"] if p["name"]}
            if len(common) >= 4 and norm(candidate["name"]) in {
                norm(x) for x in [team["name"], *team.get("aliases", [])]
            }:
                matches.append(n)
        if len(matches) != 1:
            return None
        order.extend(matches)
    return order if len(set(order)) == 2 else None


def fuse(primary, others):
    unique = {digest(r): r for r in others}
    aligned = [(r, align(primary, r)) for r in unique.values()]
    groups = defaultdict(set)
    for r, order in aligned:
        if order:
            groups[r["source"]].add(r["id"])
    linked = [(primary, [0, 1])]
    separate = []
    for r, order in aligned:
        if not order or len(groups[r["source"]]) != 1:
            separate.append(
                {"source": r["source"], "id": r["id"], "reason": "Insufficient unique match evidence"}
            )
        else:
            linked.append((r, order))
    observations = defaultdict(list)
    refs = []
    for r, order in linked:
        ref = {k: r[k] for k in ("source", "id", "version", "event", "start", "historical", "upstream")}
        refs.append(ref)
        fields = {"score": r.get("score"), "map_scores": r.get("map_scores"), "patch": r.get("patch")}
        for field, value in fields.items():
            if (
                value is None
                or value == ""
                or (
                    isinstance(value, list)
                    and any(v is None or (isinstance(v, list) and None in v) for v in value)
                )
            ):
                continue
            if field == "score":
                value = [value[i] for i in order]
            if field == "map_scores":
                value = [[scores[i] for i in order] for scores in value]
            entry = {**ref, "value": value, "kind": r["kind"]}
            if entry not in observations[field]:
                observations[field].append(entry)
    conflicts = {}
    values = {}
    independent = {}
    for field, items in observations.items():
        independent[field] = len({e["upstream"] for e in items})
        if len({digest(comparable(field, e["value"])) for e in items}) > 1:
            conflicts[field] = items
        else:
            values[field] = comparable(field, items[0]["value"])
    return {
        "id": primary["source"] + "-" + primary["id"],
        "start": instant(primary["start"]),
        "historical": primary["historical"],
        "teams": primary["teams"],
        "maps": primary["maps"],
        "evidence": refs,
        "values": values,
        "observations": dict(observations),
        "conflicts": conflicts,
        "independentSources": independent,
        "separate": separate,
        "version": digest(["fusion-2", primary, list(unique.values())]),
    }


def persist(result):
    key = result["id"]
    with transaction() as db:
        db.execute("SELECT pg_advisory_xact_lock(hashtextextended(%s,0))", (key,))
        row = db.execute("SELECT version FROM private.series WHERE canonical=%s", (key,)).fetchone()
        if row and row["version"] == result["version"]:
            return
        db.execute(
            """INSERT INTO private.series(canonical,started,historical,version,evidence)
            VALUES (%s,%s,%s,%s,%s) ON CONFLICT(canonical) DO UPDATE SET started=excluded.started,
            historical=excluded.historical,version=excluded.version,evidence=excluded.evidence,updated=now()""",
            (key, result["start"], result["historical"], result["version"], Jsonb(result)),
        )
        db.execute("DELETE FROM private.source_conflicts WHERE canonical=%s", (key,))
        db.execute("DELETE FROM private.participants WHERE canonical=%s", (key,))
        db.execute("DELETE FROM private.source_records WHERE canonical=%s", (key,))
        for ref in result["evidence"]:
            db.execute(
                """INSERT INTO private.source_records VALUES (%s,%s,%s,%s,%s)
             ON CONFLICT(provider,source_id,version) DO UPDATE SET record=excluded.record
             WHERE source_records.canonical=excluded.canonical RETURNING canonical""",
                (ref["source"], ref["id"], ref["version"], key, Jsonb(ref)),
            )
            if db.fetchone() is None:
                raise ValueError("Ambiguous source association")
        for field, items in result["conflicts"].items():
            db.execute(
                "INSERT INTO private.source_conflicts VALUES (%s,%s,%s)", (key, field, Jsonb(items))
            )
        participants = [
            (key, t["id"], p["id"], p["map"], t["name"], p["name"])
            for t in result["teams"]
            for p in t["players"]
        ]
        if participants:
            db.executemany(
                "INSERT INTO private.participants VALUES (%s,%s,%s,%s,%s,%s) ON CONFLICT DO NOTHING",
                participants,
            )


def starter(idx, sid):
    row = idx.record(sid)
    games = idx.games[sid]
    ids = [t["id"] for t in row["teams"]]
    if len(ids) != 2 or not games:
        raise ValueError("Ambiguous team participation")
    valid = {g["game_id"] for g in games}
    teams = []
    for t in row["teams"]:
        players = [
            {
                "id": p["player_id"],
                "name": p["player_name"],
                "map": p["game_id"],
                "agent": p["character_name"],
            }
            for p in idx.roster(sid)
            if p["team_id"] == t["id"]
            and p["game_id"] in valid
            and p["participation_status"] == "active"
        ]
        teams.append(
            {
                **t,
                "aliases": [a for a, choices in idx.aliases.items() if choices == {t["id"]}],
                "players": players,
            }
        )
    scores = []
    for g in games:
        by_id = {g[f"team{k}_id"]: int(g[f"team{k}_score"]) for k in (1, 2)}
        scores.append([by_id[t] for t in ids])
    return {
        "id": sid,
        "source": "starter",
        "upstream": "GRID",
        "version": idx.rev,
        "start": row["start"],
        "event": row["event"],
        "historical": True,
        "kind": "Official",
        "teams": teams,
        "maps": [g["map"] for g in games],
        "map_scores": scores,
        "score": [sum(g["winner_team_id"] == tid for g in games) for tid in ids]
        if len(games) == row["maps"]
        else None,
        "patch": games[0]["patch"] if len({g["patch"] for g in games}) == 1 else None,
    }


def reference(row, detail, version):
    teams = []
    for n in range(2):
        players = [
            {"id": str(p["player_id"]), "name": p["player_name"], "map": str(p["game_id"])}
            for p in detail["players"]
            if p["team_idx"] == n
        ]
        teams.append({"id": str(row[f"team{n}_id"]), "name": row["ab"[n]], "players": players})
    return {
        "id": row["id"],
        "source": "vct",
        "upstream": "VLR",
        "version": version,
        "start": datetime.fromtimestamp(row["ms"] / 1000, UTC).isoformat(),
        "event": row["event"],
        "historical": True,
        "kind": "Third party",
        "teams": teams,
        "maps": [r["map_name"] or "" for r in detail["maps"]],
        "map_scores": [[r["score0"], r["score1"]] for r in detail["maps"]],
        "score": [row["score0"], row["score1"]],
        "patch": row.get("patch"),
    }


def candidates_for(primary, ref):
    rows = ref.query(
        """SELECT cast(match_id as varchar) id,epoch_ms(utc_timestamp) ms,
      event,patch,team0_id,team1_id,l.team_name a,r.team_name b,score0,score1
      FROM matches JOIN teams l ON team0_id=l.team_id JOIN teams r ON team1_id=r.team_id
      WHERE status='final' AND epoch_ms(utc_timestamp)=? ORDER BY match_id""",
        [int(datetime.fromisoformat(primary["start"]).timestamp() * 1000)],
    )
    names = {norm(t["name"]) for t in primary["teams"]}
    return [
        reference(r, ref.statistics(r["id"]), ref.version)
        for r in rows
        if names & {norm(r["a"]), norm(r["b"])}
    ]


def resolve(idx, sid, ref=None):
    import duckdb

    from analytics.feeds import FILE, Reference

    require_starter()
    primary = starter(idx, sid)
    try:
        if not ref and not FILE.exists():
            # Only the refresh service should fetch the optional snapshot.
            raise FileNotFoundError
        others = candidates_for(primary, ref or Reference())
    except (OSError, duckdb.Error):
        # Do not erase any recorded disagreement when a secondary source is down.
        with transaction() as db:
            prior = db.execute(
                "SELECT evidence FROM private.series WHERE canonical=%s", ("starter-" + sid,)
            ).fetchone()
        result = fuse(primary, [])
        if prior:
            old = prior["evidence"]
            if old["evidence"][0]["version"] == idx.rev:
                result = old
            else:
                for field, observations in old["conflicts"].items():
                    result["conflicts"][field] = observations
                    result["values"].pop(field, None)
        return {**result, "referenceStatus": "Unavailable"}
    result = fuse(primary, others)
    persist(result)
    return result


@router.get("/evidence/{key}")
def evidence(key: str):
    if settings.local and key.removeprefix("starter-").isdecimal():
        from backend.history import directory

        idx = directory()
        sid = key.removeprefix("starter-")
        if sid in idx.games:
            return resolve(idx, sid)
    if settings.local and key.startswith(("grid-", "cito-")):
        from .scopes import current_rows

        for entry in current_rows():
            if key == entry["id"]:
                return {
                    **entry,
                    "conflicts": {},
                    "evidence": [{k: entry[k] for k in ("id", "source", "version", "start")}],
                }
    if not key.startswith("vct-") or not key[4:].isdecimal():
        raise HTTPException(404)
    sid = key[4:]
    with transaction() as db:
        if not settings.local:
            row = db.execute("SELECT revision,payload FROM private.sample WHERE singleton").fetchone()
            for item in row["payload"] if row else []:
                if str(item["id"]) == sid:
                    return {
                        "id": key,
                        "start": datetime.fromtimestamp(item["ms"] / 1000, UTC).isoformat(),
                        "historical": True,
                        "teams": item["teams"],
                        "evidence": [{"source": "vct", "version": row["revision"]}],
                        "conflicts": {},
                    }
            raise HTTPException(404)
        linked = db.execute(
            "SELECT canonical FROM private.source_records WHERE provider='vct' AND source_id=%s", (sid,)
        ).fetchone()
    if linked and linked["canonical"].startswith("starter-"):
        return evidence(linked["canonical"])
    from analytics.feeds import Reference

    vct = Reference()
    rows = vct.query(
        """SELECT cast(match_id as varchar) id,epoch_ms(utc_timestamp) ms,
      event,patch,team0_id,team1_id,l.team_name a,r.team_name b,score0,score1
      FROM matches JOIN teams l ON team0_id=l.team_id JOIN teams r ON team1_id=r.team_id
      WHERE status='final' AND utc_timestamp IS NOT NULL AND match_id=?""",
        [sid],
    )
    if not rows:
        raise HTTPException(404)
    return fuse(reference(rows[0], vct.statistics(sid), vct.version), [])
