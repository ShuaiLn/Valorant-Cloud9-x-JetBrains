from contextlib import asynccontextmanager
from threading import Event, Thread

from fastapi import Depends, FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy import text

from . import auth, jobs
from .config import engine, settings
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
    worker = None
    if settings.local:
        worker = Thread(target=jobs.scheduler, args=(stop,), daemon=True)
        worker.start()
    try:
        yield
    finally:
        stop.set()
        jobs.wake.set()
        if worker:
            worker.join(15)
        engine.dispose()


app = FastAPI(lifespan=lifespan, docs_url=None, redoc_url=None, openapi_url=None)


@app.middleware("http")
async def boundary(request: Request, call_next):
    try:
        response = await call_next(request)
    except Exception:  # noqa: BLE001 - Suppress private exception details at service boundaries.
        audit("failed")
        response = JSONResponse({"detail": "Service unavailable"}, 503)
    response.headers["Cache-Control"] = "no-store"
    response.headers["X-Content-Type-Options"] = "nosniff"
    return response


@app.exception_handler(RequestValidationError)
async def invalid(request, exc):
    return JSONResponse({"detail": "Invalid request"}, 422)


@app.get("/api/v1/health")
def health():
    ready()
    return {"status": "ready"}


if settings.local:
    from .history import router

    app.include_router(router, prefix="/api/v1", dependencies=[Depends(auth.visitor)])
app.include_router(auth.router, prefix="/api/v1")
app.include_router(jobs.router, prefix="/api/v1")
