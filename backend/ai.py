"""Owner policy, explicit model discovery and the serialized UTC nano-dollar ledger."""

import json
import os
import re
from datetime import UTC, datetime, timedelta

import httpx
from fastapi import APIRouter, Depends, HTTPException
from psycopg.types.json import Jsonb
from pydantic import BaseModel, ConfigDict, Field

from .auth import administrator, transaction
from .credentials import contains_secret, credential
from .fusion import digest

router = APIRouter(prefix="/admin", dependencies=[Depends(administrator)])
ENDPOINT = "https://api.openai.com/v1/"
MODEL = "gpt-5.4-nano"  # BM-2F-002. Discovery is separate from structured response support.
MODEL_ID = r"^gpt-[a-z0-9][a-z0-9._-]{0,72}$"
PROMPT = "scout-selections-2"


def ceiling(name):
    value = os.getenv(name, "0")
    if not re.fullmatch(r"\d{1,3}(?:\.\d{1,6})?", value):
        return 0
    whole, _, decimal = value.partition(".")
    return int(whole) * 1000000 + int(decimal.ljust(6, "0"))


class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)


class Policy(Strict):
    model: str = Field(MODEL, pattern=MODEL_ID)
    enabled: bool = False
    automatic: bool = False
    globalMicros: int = Field(0, ge=0, le=100000000)
    codeMicros: int = Field(0, ge=0, le=100000000)
    daily: int = Field(10, ge=1, le=10)
    output: int = Field(2000, ge=128, le=2000)
    cache: bool = True
    versions: int = Field(24, ge=1, le=24)


class Edit(Policy):
    revision: int


class Pricing(Strict):
    # Integer nanodollars per token. No default rates or implicit consent.
    version: str = Field(pattern=r"^[a-zA-Z0-9.-]{1,48}$")
    expires: int
    model: str
    context: int = Field(ge=1024, le=2000000)
    input: int = Field(gt=0, le=1000000)
    cached: int = Field(ge=0, le=1000000)
    output: int = Field(gt=0, le=1000000)
    globalMicros: int = Field(gt=0, le=100000000)
    codeMicros: int = Field(gt=0, le=100000000)
    reviewedDataControls: bool
    allowAutomatic: bool = False
    # Optional tighter bounds for a one-time, single-code acceptance run.
    owner: str | None = Field(None, pattern=r"^[0-9a-f-]{36}$")
    totalMicros: int | None = Field(None, gt=0, le=100000000)
    inputLimit: int = Field(32768, ge=1024, le=32768)


def authorization():
    try:
        terms = Pricing.model_validate_json(os.environ.get("COACH_AI_APPROVAL", ""))
        terms.globalMicros = min(terms.globalMicros, ceiling("OPENAI_GLOBAL_DAILY_BUDGET_USD"))
        terms.codeMicros = min(terms.codeMicros, ceiling("OPENAI_PER_CODE_DAILY_BUDGET_USD"))
        if (
            terms.reviewedDataControls
            and terms.globalMicros
            and terms.codeMicros
            and terms.model == MODEL
            and terms.cached <= terms.input
            and terms.expires > datetime.now(UTC).timestamp()
        ):
            return terms
    except ValueError:
        pass
    return None


def discovery_scope():
    # A new deployment can have different provider settings. Keep the ten-minute
    # cache within that deployment without recording any credential fingerprint.
    if os.getenv("VERCEL_ENV") == "preview":
        build = os.getenv("VERCEL_DEPLOYMENT_ID") or os.getenv("VERCEL_URL")
        if build:
            return "preview-" + digest(build)[:24] + "/"
    return ""


def scoped_settings(row):
    scope = discovery_scope()
    if scope:
        if row["connection"].startswith(scope):
            row["connection"] = row["connection"][len(scope) :]
        else:
            row.update(connection="Unchecked", checked=None, models=[])
    elif row["connection"].startswith("preview-"):
        row.update(connection="Unchecked", checked=None, models=[])
    if "model" not in row["policy"]:
        # Expose only verified IDs. Never echo an arbitrary environment string.
        row["policy"]["model"] = (
            MODEL if (os.getenv("OPENAI_DEFAULT_MODEL") or MODEL) == MODEL else "gpt-unverified"
        )
    return row


def settings_row(db, lock=False):
    if lock:
        # Separate policies still draw from the same account-wide spend ceiling.
        db.execute("SELECT pg_advisory_xact_lock(420016)")
    return scoped_settings(
        db.execute("SELECT * FROM private.ai_settings" + (" FOR UPDATE" if lock else "")).fetchone()
    )


def limits(row):
    policy = Policy(**row["policy"])
    terms = authorization()
    reason, cap = "", 0
    if not credential("OPENAI_API_KEY"):
        reason = "Provider unavailable"
    elif policy.model != MODEL:
        reason = "Structured responses unverified"
    elif not terms:
        reason = "Owner budget, rates or data controls unverified"
    elif (
        policy.globalMicros > terms.globalMicros
        or policy.codeMicros > terms.codeMicros
        or policy.automatic
        and not terms.allowAutomatic
    ):
        reason = "Above owner authorization"
    elif not policy.enabled or not min(policy.globalMicros, policy.codeMicros):
        reason = "Paid generation disabled"
    elif (
        not row["checked"]
        or row["checked"] < datetime.now(UTC) - timedelta(days=1)
        or MODEL not in row["models"]
        or row["connection"] != "Connected"
    ):
        reason = "Check model availability"
    else:
        money = min(policy.globalMicros, policy.codeMicros) * 1000
        cap = min(
            terms.inputLimit,
            terms.context - policy.output,
            (money - policy.output * terms.output) // terms.input,
        )
        if cap < 1024:
            reason = "Insufficient token budget"
    return policy, terms, reason, max(0, cap)


def describe(row):
    p, terms, reason, cap = limits(row)
    return dict(
        **p.model_dump(),
        revision=row["revision"],
        reason=reason,
        inputCap=cap,
        pricing=terms.version if terms else None,
        connection=row["connection"],
        checked=row["checked"],
        available=bool(credential("OPENAI_API_KEY")),
        models=row["models"],
        supported=[MODEL],
        globalConcurrency=2,
        codeConcurrency=1,
        ceiling=terms.globalMicros if terms else 0,
        codeCeiling=terms.codeMicros if terms else 0,
        cumulativeCeiling=terms.totalMicros if terms else None,
    )


@router.get("/ai/settings")
@router.get("/ai/models")
def settings():
    with transaction() as db:
        return describe(settings_row(db))


def update(db, policy):
    row = db.execute(
        """UPDATE private.ai_settings SET policy=%s,revision=revision+1 RETURNING *""",
        (Jsonb(policy.model_dump()),),
    ).fetchone()
    db.execute(
        "INSERT INTO private.ai_audit(revision,policy) VALUES (%s,%s)",
        (row["revision"], Jsonb(row["policy"])),
    )
    db.execute("UPDATE private.ai_requests SET state='released' WHERE state='reserved'")
    return describe(scoped_settings(row))


@router.patch("/ai/settings")
def change(body: Edit):
    with transaction() as db:
        row = settings_row(db, True)
        if row["revision"] != body.revision:
            raise HTTPException(409)
        p = Policy(**body.model_dump(exclude={"revision"}))
        terms = authorization()
        if (
            contains_secret(p.model.encode())
            or p.model != MODEL
            or p.codeMicros > p.globalMicros
            or p.globalMicros > (terms.globalMicros if terms else 0)
            or p.codeMicros > (terms.codeMicros if terms else 0)
            or p.automatic
            and not (terms and terms.allowAutomatic and p.enabled)
            or p.enabled
            and limits({**row, "policy": p.model_dump()})[2]
        ):
            raise HTTPException(422)
        return update(db, p)


@router.post("/ai/disable")
def disable():
    with transaction() as db:
        p = Policy(**settings_row(db, True)["policy"])
        p.enabled = p.automatic = False
        return update(db, p)


class CacheEdit(Strict):
    revision: int
    cache: bool
    versions: int = Field(24, ge=1, le=24)


@router.get("/cache")
def cache_status():
    from .cache import status

    row = settings()
    return {
        "revision": row["revision"],
        "cache": row["cache"],
        "versions": row["versions"],
        "analysis": status(),
    }


@router.patch("/cache")
def cache_update(body: CacheEdit):
    with transaction() as db:
        row = settings_row(db, True)
        if body.revision != row["revision"]:
            raise HTTPException(409)
        p = Policy(**row["policy"])
        p.cache = body.cache
        p.versions = body.versions
        return update(db, p)


def error_category(data):
    """Fixed labels only. Provider messages can echo credentials or account IDs."""
    try:
        error = json.loads(data)["error"]
        code = error.get("code")
        message = str(error.get("message", "")).lower()
    except (ValueError, KeyError, AttributeError, TypeError, RecursionError):
        return "unclassified_response"
    if code in (
        "invalid_api_key",
        "invalid_organization",
        "invalid_project",
        "organization_deactivated",
        "account_deactivated",
        "project_disabled",
        "unsupported_country_region_territory",
        "ip_not_allowed",
        "model_not_found",
        "insufficient_quota",
        "rate_limit_exceeded",
        "billing_hard_limit_reached",
    ):
        return code
    for phrase, label in (
        ("incorrect api key", "invalid_api_key"),
        ("missing scopes", "missing_scopes"),
        ("ip allowlist", "ip_not_allowed"),
        ("ip is not authorized", "ip_not_allowed"),
        ("member of an organization", "organization_membership"),
        ("didn't provide an api key", "missing_authorization"),
        ("unsupported country", "unsupported_country_region_territory"),
        ("does not have access to model", "model_access_denied"),
        ("insufficient permissions", "insufficient_permissions"),
        ("invalid authentication", "invalid_authentication"),
    ):
        if phrase in message:
            return label
    return "provider_error"


def provider(path, key, payload=None):
    with (
        httpx.Client(timeout=18, trust_env=False, follow_redirects=False) as client,
        client.stream(
            "POST" if payload else "GET",
            ENDPOINT + path,
            headers={"Authorization": "Bearer " + key},
            **({"json": payload} if payload else {}),
        ) as res,
    ):
        raw = bytearray()
        for chunk in res.iter_bytes(8192):
            if not res.is_success and len(raw) + len(chunk) > 16384:
                break
            if len(raw) + len(chunk) > 262144:
                raise ValueError
            raw.extend(chunk)
        if not res.is_success:
            res.extensions["coach_error"] = error_category(raw)
            res.raise_for_status()
        if contains_secret(bytes(raw)):
            raise ValueError
        return json.loads(raw)


@router.post("/ai/test")
@router.post("/integrations/openai/test")
def discover():
    key = credential("OPENAI_API_KEY")
    if not key:
        return settings()
    with transaction() as db:
        row = settings_row(db, True)
        if row["checked"] and row["checked"] > datetime.now(UTC) - timedelta(minutes=10):
            return describe(row)
        checking = discovery_scope() + "Checking"
        started = db.execute(
            "UPDATE private.ai_settings SET checked=clock_timestamp(),connection=%s,models='[]' RETURNING checked",
            (checking,),
        ).fetchone()["checked"]
    diagnostic = {}
    try:
        ids = sorted(
            {
                r["id"]
                for r in provider("models", key)["data"]
                if re.fullmatch(MODEL_ID, r["id"]) and not contains_secret(r["id"].encode())
            }
        )
        state = "Connected"
        diagnostic = {"httpStatus": 200, "modelListed": MODEL in ids}
    except httpx.HTTPStatusError as exc:
        state = "Access denied" if exc.response.status_code in {401, 403} else "Provider unavailable"
        diagnostic = {
            "httpStatus": exc.response.status_code,
            "category": exc.response.extensions.get("coach_error", "unclassified_response"),
            "modelListed": None,
        }
        ids = []
    except (httpx.HTTPError, KeyError, TypeError, ValueError):
        ids, state = [], "Provider unavailable"
    with transaction() as db:
        row = db.execute(
            """UPDATE private.ai_settings SET models=%s,connection=%s
               WHERE checked=%s AND connection=%s RETURNING *""",
            (Jsonb(ids), discovery_scope() + state, started, checking),
        ).fetchone()
        if not row:
            raise HTTPException(409)
        result = describe(scoped_settings(row))
    return {**result, "discovery": diagnostic}


def expire(db):
    db.execute("""UPDATE private.ai_requests a SET state=CASE WHEN state='reserved' THEN 'released' ELSE 'unknown' END
       FROM private.ai_reservations r WHERE a.id=r.request AND a.state IN ('reserved','sent') AND r.expires<=now()""")


def totals(db):
    return db.execute("""SELECT a.owner,count(*) requests,
        count(*) FILTER (WHERE state IN ('sent','reserved','unknown')) active,
        count(*) FILTER (WHERE state='unknown') unresolved,
        coalesce(sum(maximum) FILTER (WHERE state IN ('sent','reserved','unknown')),0)::bigint held,
        coalesce(sum(cost),0)::bigint spent,coalesce(sum(input_tokens),0) inputs,coalesce(sum(output_tokens),0) outputs
        FROM private.ai_requests a JOIN private.ai_reservations r ON r.request=a.id
        LEFT JOIN private.ai_usage u ON u.request=a.id
        WHERE (day=(now() AT TIME ZONE 'UTC')::date AND state<>'released')
          OR state IN ('reserved','sent','unknown') GROUP BY a.owner""").fetchall()


@router.get("/ai/usage")
def usage():
    with transaction() as db:
        expire(db)
        rows = totals(db)
        return {
            "codes": rows,
            "total": {
                k: sum(r[k] for r in rows)
                for k in ("requests", "active", "unresolved", "held", "spent", "inputs", "outputs")
            },
        }


def fingerprint(version, policy):
    return digest([str(version), policy.model, policy.output, PROMPT])


def fits(payload, cap):
    return len(json.dumps(payload, ensure_ascii=True).encode()) + 512 <= cap


def reserve(db, owner, version, job, payload, revision, automatic=False):
    row = settings_row(db, True)
    p, terms, reason, cap = limits(row)
    if (
        reason
        or row["revision"] != revision
        or automatic
        and not p.automatic
        or terms.owner
        and terms.owner != str(owner)
    ):
        raise HTTPException(403)
    expire(db)
    key = fingerprint(version, p)
    previous = db.execute(
        """SELECT job,state FROM private.ai_requests WHERE owner=%s AND fingerprint=%s
        AND environment=private.worker_environment()
        AND state NOT IN ('released','rejected')""",
        (owner, key),
    ).fetchone()
    if previous:
        if previous["state"] == "unknown" or (previous["state"] == "accepted" and not p.cache):
            raise HTTPException(409)
        return previous
    # Bound UTF-8 bytes of the entire request plus framing. Reserve the full cap.
    if not fits(payload, cap):
        raise HTTPException(413)
    maximum = cap * terms.input + p.output * terms.output
    if terms.totalMicros is not None:
        # Same settings lock as daily admission. Count unsettled work at full
        # price across days, including rejected responses with billable usage.
        committed = db.execute(
            """SELECT coalesce(sum(coalesce(u.cost,r.maximum)),0) AS amount
               FROM private.ai_reservations r JOIN private.ai_requests a ON a.id=r.request
               LEFT JOIN private.ai_usage u ON u.request=a.id
               WHERE r.pricing->>'version'=%s AND a.state<>'released'""",
            (terms.version,),
        ).fetchone()["amount"]
        if committed + maximum > terms.totalMicros * 1000:
            raise HTTPException(429)
    rows = totals(db)
    mine = [r for r in rows if r["owner"] == owner]
    for group, count, budget in [(rows, 2, p.globalMicros), (mine, 1, p.codeMicros)]:
        if (
            sum(r["active"] for r in group) >= count
            or sum(r["spent"] + r["held"] for r in group) + maximum > budget * 1000
        ):
            raise HTTPException(429)
    if mine and mine[0]["requests"] >= p.daily:
        raise HTTPException(429)
    request = db.execute(
        """INSERT INTO private.ai_requests(owner,version,job,fingerprint,model,policy,state)
         VALUES (%s,%s,%s,%s,%s,%s,'reserved') RETURNING id""",
        (owner, version, job, key, p.model, revision),
    ).fetchone()["id"]
    db.execute(
        """INSERT INTO private.ai_reservations VALUES (%s,%s,%s,now()+interval '5 minutes')""",
        (request, maximum, Jsonb(terms.model_dump())),
    )
    return None


def reconcile(db, row, raw, valid):
    try:
        u = raw["usage"]
        i, o, c = u["input_tokens"], u["output_tokens"], u["input_tokens_details"]["cached_tokens"]
        rates = Pricing(**row["pricing"])
        cost = (i - c) * rates.input + c * rates.cached + o * rates.output
        if (
            any(type(x) is not int for x in (i, o, c))
            or not 0 <= c <= i
            or o < 0
            or cost > row["maximum"]
            or i + o <= 0
        ):
            raise ValueError
    except (KeyError, TypeError, ValueError):
        db.execute("UPDATE private.ai_requests SET state='unknown' WHERE id=%s", (row["id"],))
        return False
    db.execute("INSERT INTO private.ai_usage VALUES (%s,%s,%s,%s,%s)", (row["id"], i, o, c, cost))
    db.execute(
        "UPDATE private.ai_requests SET state=%s WHERE id=%s",
        ("accepted" if valid else "rejected", row["id"]),
    )
    return valid
