import httpx
import pytest
from fastapi import HTTPException

from backend import video as v


def item():
    return {
        "id": v.LINKS[1],
        "snippet": {
            "title": "EDG vs. TH - VALORANT Champions Seoul - Grand Final - Map 1",
            "channelId": v.CHANNEL,
            "publishedAt": "2024-08-25T08:33:44Z",
            "description": "00:43 Haven - Round 1\n01:44 Haven - Round 1 - Kill example\n03:20 Sunset - Round 3",
        },
        "status": {"privacyStatus": "public", "embeddable": False},
        "contentDetails": {"duration": "PT2H39M58S"},
    }


def test_video_evidence():
    data = v.associate(v.SEOUL, item())
    assert not data["embed"] and len(data["chapters"]) == 2 and data["chapters"][1]["seconds"] == 104
    for field, bad in [
        ("channelId", "impostor"),
        ("publishedAt", "2024-08-24"),
        ("title", "EDG vs. Someone - VALORANT Champions Seoul - Grand Final"),
        ("title", item()["snippet"]["title"].replace("Map 1", "Map 2")),
    ]:
        wrong = item()
        wrong["snippet"][field] = bad
        assert not v.associate(v.SEOUL, wrong)
    assert not v.chapters("1:30 Round 3", [], None, 120)


def test_video_correction(monkeypatch):
    monkeypatch.delenv("YOUTUBE_API_KEY", raising=False)
    assert len(v.available(v.FINAL)["videos"]) == 6
    assert v.index(v.FINAL)["state"] == "Unavailable"
    assert v.outcome(None)["videos"] == []
    assert v.parse_link("https://youtu.be/" + v.LINKS[0]) == v.LINKS[0]
    for link in [
        "http://youtube.com/watch?v=" + v.LINKS[0],
        "https://youtu.be.fake/a",
        "https://youtu.be/..",
        "https://www.youtube.com@evil.com/watch?v=12345678901",
    ]:
        with pytest.raises(HTTPException):
            v.parse_link(link)
    assert not v.search(v.FINAL, v.Correction(link="https://youtu.be/00000000000"))["videos"]


def test_video_quota_and_cache(monkeypatch):
    monkeypatch.setenv("YOUTUBE_API_KEY", "unit-test-only")
    calls = []

    def response(request):
        calls.append(1)
        assert "key" not in request.url.params
        return httpx.Response(429)

    client = httpx.Client
    monkeypatch.setattr(
        httpx, "Client", lambda **kwargs: client(transport=httpx.MockTransport(response))
    )
    monkeypatch.setattr(v, "MEMORY", {})
    m = {**v.SEOUL, "id": "vct-test"}
    a = v.outcome(m)
    assert "quota" in a["message"] and not a["videos"] and len(calls) == 1
    monkeypatch.delenv("YOUTUBE_API_KEY")
    assert v.discover(m) is v.discover(m)


def test_chapter_availability_changes_only_video_eligibility(monkeypatch):
    from backend.scopes import Selection, describe, select

    monkeypatch.setattr(v, "fixture", lambda _: v.SEOUL)
    monkeypatch.delenv("YOUTUBE_API_KEY", raising=False)
    row = {
        "id": v.FINAL,
        "source": "VCT Reference",
        "version": "test",
        "start": "2024-08-25T07:00:00Z",
        "coverage": describe({"rounds": "Available"}, "Pending"),
    }
    q = Selection(
        teams=["vct:EDward Gaming"],
        modules=["VOD Playback", "Verified VOD Index"],
        n=1,
        mode="Latest Complete",
    )
    assert select(q, "VOD Playback", [row], {}, None)["eligible"] == 1
    assert not select(q, "Verified VOD Index", [row], {}, None)["selected"]
    assert "vod" not in row["coverage"]["features"]


def test_reference_fixture_matches_approved_snapshot():
    row = v.vct_rows()[0]
    metadata = v.fixture(row["id"])
    assert metadata and metadata["names"] == row["names"] and metadata["date"] == row["start"][:10]
    assert metadata["maps"] == row["mapNames"] and metadata["event"]
