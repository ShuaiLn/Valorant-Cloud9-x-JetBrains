"""Read only displayable metadata. Never join series or infer an organization from a label."""

from collections import defaultdict
from datetime import UTC, datetime, timedelta
import hashlib
import json
import os

from psycopg.errors import InsufficientPrivilege, UndefinedTable


def project(rows, facts, day, images=None):
    bindings = defaultdict(set)
    fields = defaultdict(lambda: defaultdict(set))
    for fact in facts:
        if day not in fact["valid"]:
            continue
        if fact["field"] == "binding":
            bindings[fact["namespace"], fact["value"]].add(fact["team"])
        else:
            fields[fact["team"]][fact["field"]].add(fact["value"])
    result = []
    for row in rows:
        teams = bindings[row["source"], row["id"]]
        if len(teams) != 1:
            result.append(row)
            continue
        team = next(iter(teams))
        values = fields[team]
        entry = dict(row)
        if len(values["region"]) == 1:
            entry["region"] = next(iter(values["region"]))
        if len(values["name"]) == 1:
            entry["name"] = next(iter(values["name"]))
        aliases = sorted((values["alias"] | {row["name"]}) - {entry["name"]})
        if aliases:
            entry["aliases"] = aliases
        if images and team in images:
            entry["brandingRevision"], entry["image"] = images[team]
        result.append(entry)
    return result


def display_facts(owner, start, through):
    from .auth import transaction

    # A single RLS-filtered read for the public directory. No private directory
    # inputs are passed to this query. Old installations retain source labels.
    try:
        with transaction(owner) as db:
            return db.execute(
                """SELECT team,field,namespace,value,valid,expires_at FROM private.catalog_fact
                   WHERE valid && daterange(%s,%s,'[]')""", (start, through)
            ).fetchall()
    except UndefinedTable:
        return []


def directory(rows, owner):
    day = datetime.now(UTC).date()
    facts = display_facts(owner, day, day)
    return project(rows, facts, day, marks(owner, day)) if facts else rows


def mark(row, day, owner):
    """A session-specific locator conveys no permission to retrieve the object."""
    from .selection import selection_session

    ext = "png" if row["media_type"] == "image/png" else "webp"
    path = f"teams/{row['team']}/{row['revision']}/neutral/{row['digest']}.{ext}"
    token = hashlib.sha256(json.dumps([str(owner), str(selection_session.get()), path,
                                       day.isoformat()]).encode()).hexdigest()
    image = dict(path=f"/api/v1/selection/assets/{token}.{ext}", authorized=True,
                 width=row["width"], height=row["height"], variant="neutral",
                 sha256=row["digest"], until=int(row["expires_at"].timestamp()*1000),
                 validFrom=day.isoformat(), validThrough=day.isoformat())
    return path, image


def published_assets(owner, day):
    from .auth import transaction

    if not owner or not os.getenv("CATALOG_STORAGE_READER") or not os.getenv("SUPABASE_PUBLISHABLE_KEY"):
        return []
    try:
        with transaction(owner) as db:
            rows = db.execute(
                """SELECT a.revision,a.team,a.digest,a.media_type,a.width,a.height,a.bytes,
                          least(a.expires_at,b.until,((%(day)s::date+1)::timestamp AT TIME ZONE 'UTC')) AS expires_at
                   FROM private.catalog_asset a JOIN (
                     SELECT revision,team,min(expires_at) AS until FROM private.catalog_fact
                     WHERE field='binding' AND valid @> %(day)s::date AND namespace <> 'public-roster-v1'
                     GROUP BY revision,team
                   ) b USING (revision,team)
                   WHERE a.valid @> %(day)s::date ORDER BY a.team LIMIT 501""", {"day": day}
            ).fetchall()
    except (UndefinedTable, InsufficientPrivilege):
        return []
    return rows if len(rows) <= 500 else []


def marks(owner, day):
    rows = published_assets(owner, day)
    if len({r["team"] for r in rows}) != len(rows):
        return {}
    return {r["team"]: (r["digest"], mark(r, day, owner)[1]) for r in rows}


def asset_bytes(owner, handle):
    import httpx

    def locate():
        day = datetime.now(UTC).date()
        for row in published_assets(owner, day):
            path, image = mark(row, day, owner)
            if image["path"] == "/api/v1/selection/assets/" + handle:
                return row, path

    current = locate()
    if not current:
        return
    row, path = current
    # Fixed project and private bucket. No administrative key, redirect,
    # client-specified URL or public object listing.
    url = "https://vswghpcnggjehzbrrtgg.supabase.co/storage/v1/object/authenticated/team-marks/" + path
    headers = {"apikey": os.environ["SUPABASE_PUBLISHABLE_KEY"],
               "Authorization": "Bearer " + os.environ["CATALOG_STORAGE_READER"]}
    body = bytearray()
    try:
        with httpx.stream("GET", url, headers=headers, follow_redirects=False, timeout=5,
                          trust_env=False) as response:
            if (response.status_code != 200 or response.headers.get("content-type") != row["media_type"]
                    or response.headers.get("content-encoding", "identity") != "identity"):
                return
            for part in response.iter_raw():
                if len(body)+len(part) > min(row["bytes"], 1048576):
                    return
                body.extend(part)
    except (httpx.HTTPError, ValueError):
        return
    if (len(body) == row["bytes"] and hashlib.sha256(body).hexdigest() == row["digest"]
            and locate() == current):
        return bytes(body), row["media_type"]


def public_rosters(owner):
    """Optional, explicitly cleared public bindings. Never select by private identity."""
    from .auth import transaction

    try:
        with transaction(owner) as db:
            facts = db.execute(
                """SELECT team,field,namespace,value,valid,expires_at
                   FROM private.catalog_fact WHERE team IN (
                     SELECT team FROM private.catalog_fact
                     WHERE field='binding' AND namespace='public-roster-v1'
                   ) ORDER BY team,field,namespace,value LIMIT 2001"""
            ).fetchall()
    except UndefinedTable:
        return []
    if len(facts) > 2000:
        return []
    return roster_batch(facts)


def roster_batch(facts):
    rows = []
    for binding in facts:
        if binding["field"] != "binding" or binding["namespace"] != "public-roster-v1":
            continue
        valid = binding["valid"]
        day = valid.lower
        if not day or valid.upper != day + timedelta(days=1):
            continue
        try:
            players = json.loads(binding["value"])
        except ValueError:
            continue
        if (not isinstance(players, list) or len(players) != 5
                or not all(isinstance(p, str) and p.strip() for p in players)
                or len(set(players)) != 5):
            continue
        fields = defaultdict(set)
        until = binding["expires_at"]
        for fact in facts:
            if (fact["team"] == binding["team"] and day in fact["valid"]
                    and fact["namespace"] == binding["namespace"]):
                fields[fact["field"]].add(fact["value"])
                until = min(until, fact["expires_at"])
        if len(fields["name"]) != 1 or len(fields["binding"]) != 1:
            continue
        row = dict(name=fields["name"].pop(), day=day.isoformat(), players=players,
                   aliases=sorted(fields["alias"]), until=int(until.timestamp()*1000),
                   confidence="high")
        if len(fields["region"]) == 1:
            row["region"] = fields["region"].pop()
        rows.append(row)
    # A partial batch could turn an ambiguous match into a seemingly unique one.
    if len(rows) > 500 or len(json.dumps(rows).encode()) > 65536:
        return []
    return rows


def historical(rows, owner):
    """One bounded page of public labels. Preserve original participants and all score pairs."""
    dated = [(r, datetime.fromisoformat(r["start"]).astimezone(UTC).date())
             for r in rows if r["source"] == "VCT Reference"]
    if not dated or owner is None:
        return rows
    days = [day for _, day in dated]
    facts = display_facts(owner, min(days), max(days))
    if not facts:
        return rows
    for row, day in dated:
        for game in row["maps"]:
            teams = [{"id": key, "source": row["source"], "name": name}
                     for key, name in zip(game["participantIds"], game["names"], strict=True)]
            projected = project(teams, facts, day)
            game["names"] = [team["name"] for team in projected]
    return rows
