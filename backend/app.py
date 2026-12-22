from contextlib import asynccontextmanager
from threading import Event, Thread
from time import perf_counter, process_time

import psutil
from fastapi import Depends, FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy import text

from . import (
    ai,
    auth,
    cache,
    dashboard,
    fusion,
    jobs,
    lab,
    observations,
    printing,
    profiles,
    providers,
    reports,
    resources,
    scopes,
    scouting,
    sync,
    telemetry,
    tracks,
    updates,
    video,
)
from .config import StarterDenied, engine, settings, starter_until
from . import management
from .metrics import audit, measurement


def ready():
    with engine.connect() as db:
        if not db.scalar(text("SELECT singleton FROM private.health")):
            raise RuntimeError("Service unavailable")


@asynccontextmanager
async def lifespan(_):
    try:
        with measurement() as startup:
            ready()
        audit("ready", **startup)
    except Exception:  # noqa: BLE001 - Suppress private exception details at service boundaries.
        raise RuntimeError("Database preflight failed") from None
    stop = Event()
    worker = feeds = sender = None
    if settings.local:
        worker = Thread(target=jobs.scheduler, args=(stop,), daemon=True)
        worker.start()
        from analytics.feeds import schedule

        feeds = Thread(target=schedule, args=(stop,), daemon=True)
        feeds.start()
        sender = Thread(target=sync.worker, args=(stop,), daemon=True)
        sender.start()
    try:
        yield
    finally:
        stop.set()
        jobs.wake.set()
        if worker:
            worker.join(15)
        if feeds:
            feeds.join(3)
        if sender:
            sender.join(3)
        engine.dispose()


app = FastAPI(lifespan=lifespan, docs_url=None, redoc_url=None, openapi_url=None)


@app.middleware("http")
async def boundary(request: Request, call_next):
    start, cpu = perf_counter(), process_time()
    token = starter_until.set(0)
    try:
        response = await call_next(request)
    except Exception:  # noqa: BLE001 - Suppress private exception details at service boundaries.
        audit("failed")
        response = JSONResponse({"detail": "Service unavailable"}, 503)
    finally:
        starter_until.reset(token)
    if not settings.local and response.status_code < 400 and request.url.path != "/api/v1/health":
        response.headers["Server-Timing"] = (
            f"app;dur={(perf_counter() - start) * 1000:.3f}, "
            f"process;dur={(process_time() - cpu) * 1000:.3f}, rss;desc={psutil.Process().memory_info().rss}"
        )
    if request.url.path.startswith(("/api/v1/auth/", "/api/v1/device/", "/api/v1/admin/access-codes")):
        response.headers.append("Vary", "Accept")
        if (
            request.headers.get("accept") == "application/vnd.echocore.v3+json"
            and response.status_code < 400
        ):
            response.headers["Content-Type"] = "application/vnd.echocore.v3+json"
    response.headers["Cache-Control"] = "no-store"
    response.headers["X-Content-Type-Options"] = "nosniff"
    return response


@app.exception_handler(StarterDenied)
async def restricted(request, exc):
    return JSONResponse({"detail": "Source unavailable"}, 403)


@app.exception_handler(RequestValidationError)
async def invalid(request, exc):
    return JSONResponse({"detail": "Invalid request"}, 422)


@app.get("/api/v1/health")
def health():
    ready()
    return {"status": "ready"}


if settings.local:
    from . import practice, findings
    app.include_router(findings.router, prefix="/api/v1")
    from .history import router

    app.include_router(practice.router, prefix="/api/v1")

    app.include_router(router, prefix="/api/v1", dependencies=[Depends(auth.visitor)])
elif not settings.production:
    from .preview_metrics import router

    app.include_router(router, prefix="/api/v1")
app.include_router(lab.router, prefix="/api/v1")
app.include_router(cache.router, prefix="/api/v1", dependencies=[Depends(auth.visitor)])
app.include_router(fusion.router, prefix="/api/v1", dependencies=[Depends(auth.visitor)])
app.include_router(providers.router, prefix="/api/v1", dependencies=[Depends(auth.visitor)])
app.include_router(dashboard.router, prefix="/api/v1")
app.include_router(profiles.router, prefix="/api/v1")
app.include_router(tracks.router, prefix="/api/v1")
app.include_router(observations.router, prefix="/api/v1")
app.include_router(telemetry.router, prefix="/api/v1")
app.include_router(video.router, prefix="/api/v1", dependencies=[Depends(auth.visitor)])
app.include_router(scouting.router, prefix="/api/v1", dependencies=[Depends(auth.visitor)])
app.include_router(scopes.router, prefix="/api/v1", dependencies=[Depends(auth.visitor)])
app.include_router(sync.router, prefix="/api/v1")
app.include_router(management.router, prefix="/api/v1")
app.include_router(ai.router, prefix="/api/v1")
app.include_router(reports.router, prefix="/api/v1")
app.include_router(printing.router, prefix="/api/v1")
app.include_router(providers.admin_router, prefix="/api/v1")
app.include_router(auth.router, prefix="/api/v1")
app.include_router(resources.router, prefix="/api/v1")
app.include_router(updates.router, prefix="/api/v1")
app.include_router(jobs.router, prefix="/api/v1")
