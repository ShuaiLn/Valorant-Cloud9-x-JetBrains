"""Official YouTube discovery for public fixtures, independent of the analysis worker."""

import re
import time
from datetime import UTC, datetime, timedelta
from threading import Lock
from urllib.parse import parse_qs, urlsplit

import httpx
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from .config import settings
from .credentials import contains_secret, credential
from .fusion import digest, norm
from .scopes import current_rows, vct_rows

router = APIRouter()
CHANNEL = "UCA1d3HFGFUmkKr2JIUA5Vlw"
FINAL = "vct-378829"
# Public editorial references verified against VCT Reference and the official channel.
LINKS = ("paXOFTp3Hx0", "gL_6uSn8qU4", "zyXm4WVowic", "au-dvgRIsjg", "sJGYedK4p10", "JrI3I2ouo5A")
SEOUL = {
    "id": FINAL,
    "names": ["EDward Gaming", "Team Heretics"],
    "date": "2024-08-25",
    "event": "VALORANT Champions Seoul",
    "maps": ["Haven", "Sunset", "Lotus", "Bind", "Abyss"],
}
VIDEO = re.compile(r"[a-zA-Z0-9_-]{11}")
GATE = Lock()
MEMORY = {}
ALIASES = {
    "EDward Gaming": "EDG",
    "Team Heretics": "TH",
    "Team Vitality": "VIT",
    "100 Thieves": "100T",
    "Paper Rex": "PRX",
    "G2 Esports": "G2",
    "Nongshim RedForce": "NS",
    "Cloud9": "C9",
    "Sentinels": "SEN",
    "Fnatic": "FNC",
}


class Correction(BaseModel):
    model_config = ConfigDict(extra="forbid")
    link: str | None = Field(None, max_length=500)


def parse_link(link):
    try:
        url = urlsplit(link)
        if url.scheme != "https" or url.username or url.password or url.port:
            raise ValueError
        if url.hostname == "youtu.be":
            vid = url.path[1:]
        elif (
            url.hostname in {"youtube.com", "www.youtube.com", "m.youtube.com"} and url.path == "/watch"
        ):
            vid = parse_qs(url.query).get("v", [""])[0]
        else:
            raise ValueError
        if not VIDEO.fullmatch(vid):
            raise ValueError
        return vid
    except ValueError:
        raise HTTPException(422, "Expected a YouTube watch link") from None


def fixture(sid):
    if sid == FINAL:
        return SEOUL
    if sid.startswith("vct-"):
        row = next((r for r in vct_rows() if r["id"] == sid), None)
        if not row:
            raise HTTPException(404)
        return public_match(sid, row)
    if not settings.local:
        raise HTTPException(404)
    if sid.isdecimal():
        from .fusion import resolve
        from .history import directory

        idx = directory()
        if sid not in idx.games:
            raise HTTPException(404)
        # Only send separately licensed, public reference metadata to search.
        ev = resolve(idx, sid)
        linked = next((x for x in ev["evidence"] if x["source"] == "vct"), None)
        if linked and not ev["conflicts"]:
            return public_match("vct-" + str(linked["id"]), None)
        return None
    if any(r["id"] == sid for r in current_rows()):
        return None
    raise HTTPException(404)


def public_match(sid, row):
    if settings.local:
        import duckdb

        from analytics.feeds import Reference

        try:
            ref = Reference()
            if row and ref.version != row["version"]:
                return None
            values = ref.query(
                """SELECT l.team_name a,r.team_name b,event,cast(utc_timestamp as date) AS match_day
            FROM matches JOIN teams l ON team0_id=l.team_id JOIN teams r ON team1_id=r.team_id
            WHERE match_id=? AND status='final'""",
                [sid[4:]],
            )
            if values:
                v = values[0]
                return {
                    "id": sid,
                    "names": [v["a"], v["b"]],
                    "event": v["event"],
                    "date": str(v["match_day"]),
                    "maps": [
                        m["map_name"]
                        for m in ref.query(
                            "SELECT map_name FROM maps WHERE match_id=? ORDER BY game_id", [sid[4:]]
                        )
                    ],
                }
        except (duckdb.Error, OSError):
            return None
    if row:
        return {
            "id": sid,
            "names": row["names"],
            "event": row.get("event"),
            "date": row["start"][:10],
            "maps": row["mapNames"],
        }
    return None


def chapters(text, maps, number, duration):
    """Accept only explicit, ordered official chapters. No inferred event offsets."""
    out = []
    for line in text.splitlines():
        hit = re.fullmatch(
            r"(?:(\d{1,2}):)?([0-5]?\d):([0-5]\d)\s+([a-zA-Z ]+)\s*[-·|]\s*Round (\d{1,2})(?:\s*[-·|]\s*Kill\s+([\w. -]{1,45}))?",
            line.strip(),
            re.IGNORECASE,
        )
        if not hit:
            continue
        h, m, s, name, r, kill = hit.groups()
        sec = int(h or 0) * 3600 + int(m) * 60 + int(s)
        matched = [i for i, x in enumerate(maps, 1) if x and norm(x) == norm(name)]
        if len(matched) != 1 or (number and number != matched[0]) or not int(r) or sec >= duration:
            continue
        if out and sec <= out[-1]["seconds"]:
            return []
        out.append({"map": maps[matched[0] - 1], "round": int(r), "kill": kill, "seconds": sec})
    return out[:160]


def associate(match, item):
    sn = item["snippet"]
    vid = item["id"]
    if (
        not VIDEO.fullmatch(vid)
        or item["status"]["privacyStatus"] != "public"
        or sn["channelId"] != CHANNEL
    ):
        return None
    if sn["publishedAt"][:10] != match["date"] or not match["event"]:
        return None
    title = sn["title"]
    if re.search("watch party|highlights|shorts|trailer|recap", title, re.IGNORECASE):
        return None
    parts = re.split(r"\s+(?:vs\.?|v\.)\s+", title, maxsplit=1, flags=re.IGNORECASE)
    if len(parts) != 2:
        return None
    left = parts[0].strip()
    right = re.split(r"\s+[-|–]\s+", parts[1])[0].strip()

    def same(a, b):
        return norm(a) in {norm(b), norm(ALIASES.get(b, b))}

    if not any(same(left, a) and same(right, b) for a, b in (match["names"], match["names"][::-1])):
        return None
    event = norm(match["event"])
    if event not in norm(title) or (match["id"] == FINAL and "grand final" not in norm(title)):
        return None
    num = re.search(r"\bmap\s*(\d+)\b", title, re.IGNORECASE)
    number = int(num[1]) if num else 0
    if num and not 1 <= number <= len(match["maps"]):
        return None
    if match["id"] == FINAL and LINKS[number] != vid:
        return None
    duration = re.fullmatch(r"PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", item["contentDetails"]["duration"])
    if not duration:
        return None
    h, m, s = (int(x or 0) for x in duration.groups())
    seconds = h * 3600 + m * 60 + s
    if seconds < 1200:
        return None
    return {
        "id": vid,
        "map": match["maps"][number - 1] if number else None,
        "number": number,
        "embed": bool(item["status"]["embeddable"]),
        "verified": True,
        "chapters": chapters(sn.get("description", ""), match["maps"], number, seconds),
    }


def lookup(client, match, vid):
    def fetch(path, **params):
        for attempt in range(2):
            try:
                res = client.get(
                    "https://www.googleapis.com/youtube/v3/" + path,
                    headers={"X-Goog-Api-Key": credential("YOUTUBE_API_KEY")},
                    params=params,
                )
                if res.status_code in (403, 429):
                    raise PermissionError
                if res.status_code >= 500 and not attempt:
                    continue
                if res.status_code != 200 or len(res.content) > 2**20 or contains_secret(res.content):
                    raise ValueError
                return res.json()["items"]
            except httpx.TransportError:
                if attempt:
                    raise

    if vid:
        ids = [vid]
    elif match["id"] == FINAL:
        ids = LINKS
    else:
        day = datetime.fromisoformat(match["date"])

        def daystr(d):
            return d.isoformat() + "Z"

        items = fetch(
            "search",
            part="id",
            channelId=CHANNEL,
            type="video",
            videoDuration="long",
            maxResults=20,
            q=" ".join(ALIASES.get(x, x) for x in match["names"]),
            publishedAfter=daystr(day - timedelta(days=1)),
            publishedBefore=daystr(day + timedelta(days=2)),
        )
        ids = list(
            dict.fromkeys(i["id"]["videoId"] for i in items if VIDEO.fullmatch(i["id"]["videoId"]))
        )
    if not ids:
        return []
    videos = fetch("videos", part="snippet,status,contentDetails", id=",".join(ids))
    accepted = [m for v in videos if v["id"] in ids and (m := associate(match, v))]
    return sorted(accepted, key=lambda v: v["number"])


def saved_links(match, vid):
    return [
        {
            "id": key,
            "number": i,
            "map": match["maps"][i - 1] if i else None,
            "verified": True,
            "embed": None,
            "chapters": [],
        }
        for i, key in enumerate(LINKS)
        if match == SEOUL and (not vid or vid == key)
    ]


def outcome(match, vid=None):
    """Only the activated video page requests a lookup. Never authorize arbitrary searches."""
    videos = saved_links(match, vid)
    message = (
        "Known official links · live metadata unavailable" if videos else "Discovery not configured"
    )
    if not match or not match.get("event"):
        message = "Public competition evidence unavailable"
    elif credential("YOUTUBE_API_KEY"):
        try:
            with httpx.Client(timeout=10, follow_redirects=False) as client:
                videos = lookup(client, match, vid)
            message = "Official YouTube metadata checked" if videos else "No verified official match"
        except PermissionError:
            message = "API permission or quota limit"
        except (ValueError, TypeError, KeyError, IndexError, AttributeError, httpx.HTTPError):
            message = "Video service unavailable"
    if vid and not videos:
        message += " · Corrective link unverified"
    return {
        "videos": videos,
        "message": message,
        "status": "Available" if videos else "Unverified" if vid else "Unavailable",
        "index": "Partial" if any(v["chapters"] for v in videos) else "Unavailable",
    }


def video_coverage(sid, coverage, budget, charged):
    from .scopes import StopSearch

    try:
        match = fixture(sid)
        if not charged and not cached(match):
            if budget.used["candidates"] >= budget.cap["candidates"]:
                raise StopSearch("Candidate limit reached")
            budget.used["candidates"] += 1
        result = discover(match)
        state = result["status"]
        timing = result["index"]
    except (HTTPException, OSError, ValueError, PermissionError):
        state, timing = "Unverified", "Unavailable"
    return {
        **coverage,
        "features": {**coverage["features"], "vod": state, "vodIndex": timing},
        "vod": state,
        "vodIndex": timing,
    }


def cached(match):
    key = digest(["video-1", match, None, bool(credential("YOUTUBE_API_KEY"))])
    return MEMORY.get(key, (0, None))[0] > time.time()


def discover(match, vid=None):
    key = digest(["video-1", match, vid, bool(credential("YOUTUBE_API_KEY"))])
    with GATE:
        now = time.time()
        for k in list(MEMORY):
            if MEMORY[k][0] <= now:
                del MEMORY[k]
        if key in MEMORY:
            return MEMORY[key][1]
        if len(MEMORY) >= 256:
            MEMORY.pop(next(iter(MEMORY)))
        if credential("YOUTUBE_API_KEY") and match and match.get("event"):
            from .auth import transaction

            with transaction() as db:
                period = datetime.now(UTC).strftime("%Y-%m-%d")
                if not db.execute(
                    """INSERT INTO private.data_sources(name,used,minute) VALUES('Video quota',1,%s)
                    ON CONFLICT(name) DO UPDATE SET used=CASE WHEN data_sources.minute=excluded.minute
                    THEN data_sources.used+1 ELSE 1 END,minute=excluded.minute
                    WHERE data_sources.minute<>excluded.minute OR data_sources.used<40 RETURNING used""",
                    (int(period.replace("-", "")),),
                ).fetchone():
                    return {
                        "videos": [],
                        "status": "Unavailable",
                        "index": "Unavailable",
                        "message": "Daily search limit reached",
                    }
        result = outcome(match, vid)
        MEMORY[key] = (
            now
            + (86400 if result["videos"] or result["message"] == "No verified official match" else 900),
            result,
        )
        return result


@router.get("/matches/{sid}/vods")
def available(sid: str):
    return discover(fixture(sid))


@router.post("/matches/{sid}/vods/discover")
def search(sid: str, data: Correction):
    return discover(fixture(sid), parse_link(data.link) if data.link else None)


@router.get("/matches/{sid}/vod-index")
def index(sid: str):
    data = available(sid)
    return {
        "state": data["index"],
        "entries": [{"video": v["id"], **c} for v in data["videos"] for c in v["chapters"]],
    }
