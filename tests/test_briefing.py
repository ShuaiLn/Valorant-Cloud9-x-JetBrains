"""EC-10 · explicit ordered, session-bound practice copies."""

import re
import zlib

import pytest

from backend import jobs, printing, reports
from tests.test_coach import PREFIX, assemble
from tests.test_coach import session as session  # noqa: PLC0414


def review(session, paper="A4"):
    client, _, _ = session
    saved = assemble(session)
    return client, {
        "versionId": saved["id"],
        "paper": paper,
        "sectionIds": ["guide-1", "guide-0"],
        "cues": {"guide-1": "response"},
    }


@pytest.mark.parametrize("paper", ["Letter", "A4"])
def test_review(session, paper, monkeypatch):
    client, body = review(session, paper)
    monkeypatch.setattr(reports, "build", lambda *a: pytest.fail("Unnecessary analysis"))
    url = PREFIX + "/briefings/preview"
    assert client.post(url, json=dict(body, sectionIds=["private"])).status_code == 403
    assert client.post(url, json=dict(body, cues={"guide-1": "private"})).status_code == 422
    r = client.post(url, json=body)
    assert r.status_code == 200
    page = r.json()
    html = page["html"]
    assert html.index("Practice / Defense") < html.index("Practice / Attack")
    assert "LOUD" not in html and "guide-1" not in html
    export = PREFIX + "/reports/" + body["versionId"] + "/exports"
    data = dict(body, review={k: page[k] for k in ("digest", "expiresAt", "key")})
    assert client.post(export, json=dict(data, cues={})).status_code == 409
    result = client.post(export, json=data)
    assert result.status_code == 202
    assert result.json() == client.post(export, json=data).json()
    assert jobs.execute()
    link = PREFIX + "/exports/" + result.json()["id"]
    copy = client.get(link)
    assert copy.status_code == 200
    assert client.get(link).status_code == 404
    content = b"".join(
        zlib.decompress(s) for s in re.findall(rb"stream\n(.*?)\nendstream", copy.content, re.DOTALL)
    )
    assert content.index(b"(Practice / Defense)") < content.index(b"(Practice / Attack)")
    assert (b"595 842" if paper == "A4" else b"612 792") in copy.content
    # Check all approved cell values against extracted tagged text in reading order.
    text = b" ".join(re.findall(rb"\((.*?)\) Tj", content)).decode("ascii")
    for marker in ("PHASE-7-PRACTICAL-005", "Administrator Diagnostics",
                   "scout-selections-2", "Policy update committed", "Mean completion latency"):
        assert marker not in html and marker not in text
    cursor = 0
    for value in re.findall("<td>(.*?)</td>", html):
        cursor = text.index(value, cursor) + len(value)
    assert b"LOUD" not in content and b"guide-1" not in content
    assert reports.ACTIONS["response"] in html and b"Rehearse the proposed response" in content


def test_revoked_during_preview(session, monkeypatch):
    client, body = review(session)
    original = printing.html

    def withdraw(view):
        monkeypatch.setattr(reports, "granted", lambda *a: False)
        return original(view)

    monkeypatch.setattr(printing, "html", withdraw)
    assert client.post(PREFIX + "/briefings/preview", json=body).status_code == 403


def test_session_fence_and_revoked_download(session, monkeypatch):
    import secrets

    from fastapi.testclient import TestClient

    from backend import auth, document
    from backend.app import app
    from backend.config import settings

    client, body = review(session)
    _, owner, _ = session
    other = TestClient(app, base_url="https://127.0.0.1", headers={"Origin": settings.origin})
    token = secrets.token_urlsafe()
    with auth.transaction() as db:
        db.execute(
            "INSERT INTO private.sessions(digest,owner) VALUES (%s,%s)", (auth.digest(token), owner)
        )
    other.cookies.set(auth.COOKIE, token)
    endpoint = PREFIX + "/briefings/preview"
    page = client.post(endpoint, json=body).json()
    data = dict(body, review={k: page[k] for k in ("digest", "expiresAt", "key")})
    url = PREFIX + "/reports/" + body["versionId"] + "/exports"
    assert other.post(url, json=data).status_code == 409
    assert client.post(url, json=dict(data, review=dict(data["review"], expiresAt=1))).status_code == 410
    with monkeypatch.context() as flags:
        flags.setenv("COACH_PDF_DISABLED", "1")
        assert client.post(url, json=data).status_code == 503
        assert client.post(endpoint, json=body).status_code == 200
    receipt = client.post(url, json=data).json()
    assert jobs.execute()
    path = PREFIX + "/exports/" + receipt["id"]
    assert other.get(path).status_code == 404
    original = document.pdf

    def withdraw(view):
        result = original(view)
        monkeypatch.setattr(reports, "granted", lambda *a: False)
        return result

    monkeypatch.setattr(document, "pdf", withdraw)
    assert client.get(path).status_code == 403
    assert client.get(path).status_code == 404
