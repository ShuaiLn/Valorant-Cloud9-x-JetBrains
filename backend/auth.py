"""Separate, expiring administrator and access-code sessions."""

import hashlib
import hmac
import os
import secrets
import time
from contextlib import contextmanager
from typing import Literal
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from psycopg.rows import dict_row
from pydantic import BaseModel, ConfigDict, Field

from .config import GRID_END, GRID_REVISION, POLICY, engine, grid_active, settings, starter_until

router = APIRouter()
COOKIE = "match_room"
Audience = Literal["visitor", "participant", "judge"]
GRID_AUDIENCES = ("participant", "judge")


def digest(value, key="SESSION_SECRET"):
    signing_key = os.environ[key].encode()
    if settings.production and key == "SESSION_SECRET":
        # The hosted database and secret can be shared. Keep sessions and rate limits separate.
        signing_key = hmac.digest(signing_key, b"match-room/production/session/v1", "sha256")
    return hmac.new(signing_key, value.encode(), hashlib.sha256).hexdigest()


@contextmanager
def transaction(owner=None):
    with (
        engine.begin() as connection,
        connection.connection.driver_connection.cursor(row_factory=dict_row) as db,
    ):
        db.execute(
            """SELECT set_config('match.environment',%s,true),
                      set_config('match.sync_destination',%s,true),
                      set_config('match.internal',%s,true),set_config('match.owner',%s,true)""",
            (settings.environment, settings.sync_destination, "on" if owner is None else "off", str(owner or "")),
        )
        yield db


def origin(request: Request):
    if (
        request.method not in {"GET", "HEAD", "OPTIONS"}
        and request.headers.get("origin") != settings.origin
    ):
        raise HTTPException(403)


def checked_session(request: Request):
    origin(request)
    token = request.cookies.get(COOKIE)
    if not token:
        raise HTTPException(401)
    with transaction() as db:
        row = db.execute(
            """UPDATE private.sessions s SET touched=now() FROM private.codes c
            WHERE s.digest=%s AND c.id=s.owner AND NOT c.revoked AND c.expires>now()
            AND s.issued>now()-interval '8 hours' AND s.touched>now()-interval '30 minutes'
            RETURNING s.owner, split_part(c.digest, ':', 1) AS tag,
            floor(extract(epoch FROM c.expires))::bigint AS code_end,
            floor(extract(epoch FROM s.issued + interval '8 hours'))::bigint AS session_end""",
            (digest(token),),
        ).fetchone()
    if not row:
        raise HTTPException(401)
    return row


async def access_session(session: dict = Depends(checked_session)):
    # FastAPI copies this task's context into synchronous route handlers.
    # A browser judge grant authorizes device processing only.
    until = 0
    if settings.local and session["tag"] == "grid1-participant":
        until = min(session["code_end"], session["session_end"], GRID_END)
    token = starter_until.set(until)
    try:
        yield session
    finally:
        starter_until.reset(token)


def visitor(session: dict = Depends(access_session)):
    return session["owner"]


def code_digest(code: str, audience: Audience):
    # A versioned, purpose-bound digest keeps migration 015 and legacy visitor codes compatible.
    if audience == "visitor":
        return digest(code, "ACCESS_CODE_PEPPER")
    if audience not in GRID_AUDIENCES:
        raise ValueError("Unknown access audience")
    prefix = f"grid1-{audience}:"
    return prefix + digest(prefix + code, "ACCESS_CODE_PEPPER")


class Login(BaseModel):
    model_config = ConfigDict(extra="forbid")
    code: str = Field(min_length=1, max_length=128)


ADMIN = "match_admin"


def encode_password(password, salt=None):
    salt = salt or secrets.token_hex(16)
    derived = hashlib.scrypt(
        password.encode(), salt=bytes.fromhex(salt), n=32768, r=8, p=1, maxmem=64 * 1024 * 1024, dklen=32
    )
    return f"scrypt:{salt}:{derived.hex()}"


def administrator(request: Request):
    origin(request)
    token = request.cookies.get(ADMIN)
    generation = os.getenv("ADMIN_ACCESS_HASH")
    if not token or not generation:
        raise HTTPException(401)
    with transaction() as db:
        if not db.execute(
            """UPDATE private.admin_sessions SET touched=now()
            WHERE digest=%s AND generation=%s AND touched>now()-interval '15 minutes'
            AND issued>now()-interval '1 hour' RETURNING issued""",
            (digest(token), digest(generation)),
        ).fetchone():
            raise HTTPException(401)
    return True


class Password(BaseModel):
    model_config = ConfigDict(extra="forbid")
    password: str = Field(min_length=1, max_length=256)


def describe(admin):
    return {
        "authenticated": True,
        "local": settings.local,
        "role": "administrator" if admin else "visitor",
        "idle": 900 if admin else 1800,
    }


def clear(db, request, response):
    for name, table in ((COOKIE, "sessions"), (ADMIN, "admin_sessions")):
        if token := request.cookies.get(name):
            db.execute(f"DELETE FROM private.{table} WHERE digest=%s", (digest(token),))
            response.delete_cookie(name, secure=True, httponly=True, samesite="strict")


def authenticate(data, request, response):
    origin(request)
    admin = isinstance(data, Password)
    ip = request.client.host if request.client else "anonymous"
    fingerprint = digest(("admin:" if admin else "visitor:") + ip)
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
            raise HTTPException(429, headers={"Retry-After": "60"})
        if admin:
            generation = os.getenv("ADMIN_ACCESS_HASH", "")
            try:
                kind, salt, _ = generation.split(":")
                valid = (
                    kind == "scrypt"
                    and len(salt) == 32
                    and hmac.compare_digest(encode_password(data.password, salt), generation)
                )
            except (ValueError, TypeError):
                valid = False
        else:
            code = db.execute(
                """UPDATE private.codes SET last_used=now(),sign_ins=sign_ins+1
                WHERE digest=ANY(%s) AND NOT revoked AND expires>now() RETURNING id""",
                ([code_digest(data.code, a) for a in ("visitor", *GRID_AUDIENCES)],),
            ).fetchone()
            valid = bool(code)
        if valid:
            db.execute("DELETE FROM private.failures WHERE fingerprint=%s", (fingerprint,))
            clear(db, request, response)
            token = secrets.token_urlsafe(32)
            if admin:
                db.execute(
                    "INSERT INTO private.admin_sessions(digest,generation) VALUES (%s,%s)",
                    (digest(token), digest(generation)),
                )
            else:
                db.execute(
                    "INSERT INTO private.sessions(digest,owner) VALUES (%s,%s)",
                    (digest(token), code["id"]),
                )
            response.set_cookie(
                ADMIN if admin else COOKIE,
                token,
                max_age=3600 if admin else 28800,
                httponly=True,
                secure=True,
                samesite="strict",
            )
    if not valid:
        raise HTTPException(401)
    return describe(admin)


@router.post("/auth/access-code")
def login(data: Login, request: Request, response: Response):
    return authenticate(data, request, response)


@router.post("/auth/admin")
def admin_login(data: Password, request: Request, response: Response):
    return authenticate(data, request, response)


@router.get("/auth/session")
def session(request: Request):
    if request.cookies.get(ADMIN):
        administrator(request)
        return describe(True)
    checked_session(request)
    return describe(False)


@router.post("/auth/logout")
def logout(request: Request, response: Response):
    origin(request)
    with transaction() as db:
        clear(db, request, response)
    return {"authenticated": False}


def issue(days=7, label="Access code", audience: Audience = "visitor"):
    code = secrets.token_urlsafe(24)
    with transaction() as db:
        row = db.execute(
            """INSERT INTO private.codes(digest,expires,label)
            VALUES (%s,now()+%s*interval '1 day',%s) RETURNING id""",
            (code_digest(code, audience), days, label),
        ).fetchone()
    return row["id"], code


class CodeOptions(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    label: str = Field(min_length=1, max_length=60)
    audience: Audience = "visitor"
    days: int = Field(ge=1, le=365, default=7)


class Change(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    label: str | None = Field(default=None, min_length=1, max_length=60)
    days: int | None = Field(default=None, ge=0, le=365)


@router.get("/admin/access-codes", dependencies=[Depends(administrator)])
def codes():
    with transaction() as db:
        return db.execute("""SELECT id,label,created,expires,revoked,expires<=now() AS expired,
             last_used,sign_ins,CASE split_part(digest, ':', 1)
               WHEN 'grid1-judge' THEN 'judge' WHEN 'grid1-participant' THEN 'participant'
               ELSE 'visitor' END AS audience
             FROM private.codes ORDER BY created DESC NULLS LAST,id""").fetchall()


@router.post("/admin/access-codes", dependencies=[Depends(administrator)], status_code=201)
def create(data: CodeOptions):
    key, code = issue(data.days, data.label, data.audience)
    return {"id": key, "code": code}


@router.patch("/admin/access-codes/{key}", dependencies=[Depends(administrator)])
def edit(key: UUID, data: Change):
    with transaction() as db:
        row = db.execute(
            """UPDATE private.codes SET label=coalesce(%s,label),
            expires=coalesce(now()+%s::integer*interval '1 day',expires)
            WHERE id=%s AND NOT revoked AND expires>now() RETURNING id""",
            (data.label, data.days, key),
        ).fetchone()
        if not row:
            raise HTTPException(404)
        if data.days == 0:
            db.execute("DELETE FROM private.sessions WHERE owner=%s", (key,))
        return row


@router.delete("/admin/access-codes/{key}", dependencies=[Depends(administrator)])
def revoke(key: UUID):
    with transaction() as db:
        row = db.execute(
            "UPDATE private.codes SET revoked=true WHERE id=%s RETURNING id", (key,)
        ).fetchone()
        if not row:
            raise HTTPException(404)
        db.execute("DELETE FROM private.sessions WHERE owner=%s", (key,))
        return row


@router.get("/device/access")
def device_access(request: Request, response: Response):
    """Authorize the private browser workspace without accepting any match identifier."""
    session = checked_session(request)
    owner = session["owner"]
    audience = next((a for a in GRID_AUDIENCES if session["tag"] == "grid1-" + a), "visitor")
    stop = min(GRID_END, session["code_end"])
    now = int(time.time())
    enabled = (
        audience in GRID_AUDIENCES
        and POLICY["starter"][0]
        and (audience != "judge" or POLICY["starter"][3])
        and grid_active(now)
        and now < stop
    )
    response.headers["Cache-Control"] = "private, no-store"
    return {
        "enabled": enabled,
        "audience": audience,
        "revision": GRID_REVISION,
        "until": min(stop, session["session_end"], now + 300),
        "cacheUntil": min(stop, now + 86400),
        "namespace": digest("device-identity-v1/" + str(owner)),
        "material": digest("device-at-rest-v1/" + str(owner)) if enabled else None,
    }
