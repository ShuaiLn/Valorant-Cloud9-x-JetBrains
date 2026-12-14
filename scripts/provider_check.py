"""Explicit workstation-only checks. No application routes or background tasks."""

import argparse
import base64
import json
import logging
import os
from decimal import Decimal

import httpx
from dotenv import dotenv_values

from backend.config import settings
from backend.credentials import contains_secret, credential
from scripts.preview import FILE, verify_local

KEYS = {
    "matches": ("GRID_API_KEY", "CITO_API_KEY"),
    "github": ("GITHUB_TOKEN",),
    "video": ("YOUTUBE_API_KEY",),
    "models": ("OPENAI_API_KEY",),
    "structured": ("OPENAI_API_KEY",),
}
MODEL = "gpt-5.4-nano"
MODELS = (MODEL, "gpt-5.4-mini", "gpt-5.4", "gpt-4.1-mini", "gpt-4.1", "gpt-4o-mini")
REQUEST = {
    "model": MODEL,
    "store": False,
    "input": "Return the boolean true for ok.",
    "max_output_tokens": 32,
    "text": {
        "format": {
            "type": "json_schema",
            "name": "probe",
            "strict": True,
            "schema": {
                "type": "object",
                "properties": {"ok": {"type": "boolean"}},
                "required": ["ok"],
                "additionalProperties": False,
            },
        }
    },
}


def configure(mode):
    verify_local()
    if not settings.local or FILE.resolve().parent != FILE.parent.resolve():
        raise PermissionError
    private = dotenv_values(FILE, interpolate=False, encoding="utf-8-sig")
    for key in KEYS[mode]:
        if not credential(key):
            os.environ[key] = private.get(key) or ""
        if not credential(key):
            raise PermissionError


def matches():
    from analytics.feeds import cito_teams
    from backend.fusion import align, instant, norm
    from backend.providers import Cito, Grid

    grid, cito = Grid(), Cito()
    official = list(grid.recent(1))
    other = list(cito.recent(1))
    pairs = []
    for row in official:
        if row["id"] == "6":
            continue
        names = {norm(t["baseInfo"]["name"]) for t in row["teams"]}
        for item in other:
            if instant(row["startTimeScheduled"]) != instant(item["starts_at"]):
                continue
            if names == {norm(t["name"]) for t in cito_teams(item)}:
                pairs.append((row, item))
    linked = actual = 0
    for row, item in pairs[:3]:
        state = grid.state(row["id"])
        detail = cito.details("matches", item["id"])
        if not state["finished"] or detail.get("status") != "Completed":
            continue
        a = {
            "start": row["startTimeScheduled"],
            "teams": state["teams"],
            "maps": [(g.get("map") or {}).get("name") for g in state["games"]],
        }
        b = {
            "start": detail["starts_at"],
            "teams": cito_teams(detail),
            "maps": [g.get("map") for g in detail.get("games") or []],
        }
        if all(a["maps"]) and all(b["maps"]) and align(a, b):
            linked += 1
            if state.get("startedAt") and instant(state["startedAt"]) == instant(b["start"]):
                actual += 1
    return {
        "grid": len(official),
        "cito": len(other),
        "candidates": len(pairs),
        "checked": min(len(pairs), 3),
        "scheduled_alignment": linked,
        "actual_alignment": actual,
        "grid_bytes": grid.received,
        "cito_bytes": cito.received,
    }


def github():
    from analytics.index import API, Index, Store, discover

    store = Store()
    rev = discover(store, force=True)
    index = Index(store, rev=rev)
    blob = index.files["meta/teams.csv"]
    local = store.meta(rev, blob)
    url = API + "/contents/meta/teams.csv?ref=" + rev
    response = store.request(url)
    data = response.json()
    valid = data["sha"] == blob["sha"] and base64.b64decode(data["content"]) == local.read_bytes()
    check = store.request(url, {"If-None-Match": response.headers["etag"]})
    return {
        "pin": rev,
        "verified": valid,
        "conditional": check.status_code,
        "core_limit": int(response.headers["x-ratelimit-limit"]),
        "remaining": int(check.headers["x-ratelimit-remaining"]),
    }


def video(client):
    # Fixed public event. No historical provider records are sent to Google.
    url = "https://www.googleapis.com/youtube/v3/"
    headers = {"X-Goog-Api-Key": credential("YOUTUBE_API_KEY")}
    search = (
        client.get(
            url + "search",
            headers=headers,
            params={
                "part": "snippet",
                "q": "EDG vs TH VALORANT Champions 2024 Grand Final full VOD",
                "type": "video",
                "maxResults": 10,
                "videoDuration": "long",
            },
        )
        .raise_for_status()
        .json()
    )
    ids = list(dict.fromkeys(i["id"]["videoId"] for i in search["items"]))
    if not ids:
        return {"candidates": 0}
    response = (
        client.get(
            url + "videos",
            headers=headers,
            params={"part": "snippet,status,contentDetails,player", "id": ",".join(ids)},
        )
        .raise_for_status()
        .json()
    )
    items = response["items"]
    candidates = [
        v
        for v in items
        if v["snippet"]["title"] == "EDG vs. TH - VALORANT Champions Seoul - Grand Final"
        and v["snippet"]["channelTitle"] == "VALORANT Champions Tour"
        and v["snippet"]["publishedAt"].startswith("2024-08-25")
        and v["status"]["privacyStatus"] == "public"
    ]
    return {
        "unique": len(ids),
        "metadata": len(items),
        "candidates": len(candidates),
        "embed_candidates": sum(
            bool(v["status"]["embeddable"] and v.get("player", {}).get("embedHtml")) for v in candidates
        ),
    }


def cost(inputs, outputs):
    if any(type(n) is not int or n < 0 for n in (inputs, outputs)):
        raise ValueError
    return (inputs * Decimal("0.20") + outputs * Decimal("1.25")) / 1_000_000


def openai_check(client, mode, approval, marker):
    url = "https://api.openai.com/v1/"
    headers = {"Authorization": "Bearer " + credential("OPENAI_API_KEY")}
    if mode == "models":
        response = client.get(url + "models", headers=headers).raise_for_status()
        ids = {item["id"] for item in response.json()["data"]}
        return {"visible_candidates": [model for model in MODELS if model in ids]}
    # One fixed synthetic request only. Reserve before I/O even if the response is lost.
    if mode != "structured" or approval != "0.01" or cost(4096, 32) > Decimal(approval):
        raise PermissionError
    with marker.open("x", encoding="ascii") as f:
        f.write("One request reserved. No automatic retry.\n")
    response = client.post(url + "responses", headers=headers, json=REQUEST).raise_for_status()
    result = response.json()
    usage = result["usage"]
    inputs, outputs = usage["input_tokens"], usage["output_tokens"]
    estimate = cost(inputs, outputs)
    if (
        inputs > 4096
        or outputs > 32
        or usage["total_tokens"] != inputs + outputs
        or estimate > Decimal(approval)
    ):
        raise ValueError
    content = [part for item in result.get("output", []) for part in item.get("content", [])]
    valid = (
        result.get("status") == "completed"
        and len(content) == 1
        and content[0]["type"] == "output_text"
        and json.loads(content[0]["text"]) == {"ok": True}
        and json.loads(content[0]["text"])["ok"] is True
    )
    return {
        "structured": valid,
        "input_tokens": inputs,
        "output_tokens": outputs,
        "estimated_usd": str(estimate),
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("check", choices=KEYS)
    parser.add_argument("--approved-usd", choices=["0.01"])
    args = parser.parse_args()
    logging.disable(logging.CRITICAL)
    try:
        configure(args.check)
        with httpx.Client(trust_env=False, follow_redirects=False, timeout=20) as client:
            if args.check == "matches":
                result = matches()
            elif args.check == "github":
                result = github()
            elif args.check == "video":
                result = video(client)
            else:
                result = openai_check(
                    client,
                    args.check,
                    args.approved_usd,
                    settings.root / "checkpoints" / "2F-002-openai.reserved",
                )
        output = json.dumps(result)
        if contains_secret(output.encode()):
            raise ValueError
        print(output)
    except httpx.HTTPStatusError as exc:
        raise SystemExit(f"Provider HTTP {exc.response.status_code}") from None
    except Exception as exc:  # noqa: BLE001 - never print private settings or upstream diagnostics
        raise SystemExit("Check stopped: " + type(exc).__name__) from None


if __name__ == "__main__":
    main()
