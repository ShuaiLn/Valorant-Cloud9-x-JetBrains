"""Phase 0 access codes. The cleartext code is delivered once, outside the API."""

import hashlib
import hmac
import os
import secrets
from contextlib import contextmanager

from fastapi import APIRouter, HTTPException, Request, Response
from psycopg.rows import dict_row
from pydantic import BaseModel, ConfigDict, Field

from .config import engine, settings

router = APIRouter()
COOKIE = "match_room"


def digest(value, key="SESSION_SECRET"):
    return hmac.new(os.environ[key].encode(), value.encode(), hashlib.sha256).hexdigest()


@contextmanager
def transaction(owner=None):
    with (
        engine.begin() as connection,
        connection.connection.driver_connection.cursor(row_factory=dict_row) as db,
    ):
        if owner is None:
            db.execute("SELECT set_config('match.internal','on',true)")
        else:
            db.execute("SELECT set_config('match.owner',%s,true)", (str(owner),))
        yield db


def origin(request: Request):
    if request.method == "POST" and request.headers.get("origin") != settings.origin:
        raise HTTPException(403)


def visitor(request: Request):
    origin(request)
    token = request.cookies.get(COOKIE)
    if not token:
        raise HTTPException(401)
    with transaction() as db:
        row = db.execute(
            """UPDATE private.sessions s SET touched=now() FROM private.codes c
            WHERE s.digest=%s AND c.id=s.owner AND NOT c.revoked AND c.expires>now()
            AND s.issued>now()-interval '8 hours' AND s.touched>now()-interval '30 minutes'
            RETURNING s.owner""",
            (digest(token),),
        ).fetchone()
    if not row:
        raise HTTPException(401)
    return row["owner"]


class Login(BaseModel):
    model_config = ConfigDict(extra="forbid")
    code: str = Field(min_length=1, max_length=128)


@router.post("/auth/access-code")
def login(data: Login, request: Request, response: Response):
    origin(request)
    fingerprint = digest(request.client.host if request.client else "anonymous")
    with transaction() as db:
        attempts = db.execute(
            """INSERT INTO private.failures AS f(fingerprint) VALUES (%s)
            ON CONFLICT(fingerprint) DO UPDATE SET
            attempts=CASE WHEN f.since < now()-interval '1 minute' THEN 1 ELSE f.attempts+1 END,
            since=CASE WHEN f.since < now()-interval '1 minute' THEN now() ELSE f.since END
            RETURNING attempts""",
            (fingerprint,),
        ).fetchone()["attempts"]
        if attempts > 10:
            raise HTTPException(429)
        code = db.execute(
            """SELECT id FROM private.codes WHERE digest=%s AND NOT revoked AND expires>now()""",
            (digest(data.code, "ACCESS_CODE_PEPPER"),),
        ).fetchone()
        if code:
            db.execute("DELETE FROM private.failures WHERE fingerprint=%s", (fingerprint,))
            token = secrets.token_urlsafe(32)
            db.execute(
                "INSERT INTO private.sessions(digest,owner) VALUES (%s,%s)", (digest(token), code["id"])
            )
            response.set_cookie(
                COOKIE, token, max_age=28800, httponly=True, secure=True, samesite="strict"
            )
    if not code:
        raise HTTPException(401)
    return {"authenticated": True, "local": settings.local}


@router.get("/auth/session")
def session(request: Request):
    visitor(request)
    return {"authenticated": True, "local": settings.local}


@router.post("/auth/logout")
def logout(request: Request, response: Response):
    owner = visitor(request)
    with transaction(owner) as db:
        db.execute("DELETE FROM private.sessions WHERE digest=%s", (digest(request.cookies[COOKIE]),))
    response.delete_cookie(COOKIE, secure=True, httponly=True, samesite="strict")
    return {"authenticated": False}


def issue(days=7):
    code = secrets.token_urlsafe(24)
    with transaction() as db:
        row = db.execute(
            """INSERT INTO private.codes(digest,expires) VALUES (%s, now()+%s*interval '1 day')
                     RETURNING id""",
            (digest(code, "ACCESS_CODE_PEPPER"), days),
        ).fetchone()
    return row["id"], code
