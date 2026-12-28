"""SP-00 regression launcher for an isolated local cluster and existing offline fixtures."""

import contextlib
import io
import os
import runpy
import socket
import subprocess
import sys
from pathlib import Path

import psycopg
from dotenv import load_dotenv

from scripts import local

PORT = 55473
CHECKS = "docs.echocore.spark.checks."


def main():
    folder = Path(os.environ["TEMP"]).resolve(strict=True)
    if (
        folder.parent != Path("D:/Temp")
        or not folder.name.startswith("Spark-SP00-")
        or Path(sys.executable) != local.PY
        or not __debug__
    ):
        raise RuntimeError("Use a separate SP-00 TEMP directory and the reviewed SDK")
    root = folder / "isolated"
    local.ROOT, local.PG, local.CONF, local.PORT = root, root / "postgres", root / ".env", PORT
    op, *args = sys.argv[1:]
    if op == "setup":
        if root.exists():
            raise RuntimeError("Require an unused directory")
        with socket.socket() as port:
            port.bind(("127.0.0.1", PORT))
        local.setup()
    if (
        not local.CONF.is_file()
        or root.resolve() != root
        or local.PG.resolve() != local.PG
        or local.CONF.resolve() != local.CONF
    ):
        raise RuntimeError("Missing or redirected test cluster")
    load_dotenv(local.CONF, override=True, interpolate=False)
    if op == "pytest":
        # Verify the signed practice index through its normal backend loader.
        os.environ.pop("SESSION_SECRET", None)
    from backend.config import engine, settings

    if not (settings.local and engine.url.host == "127.0.0.1" and engine.url.port == PORT):
        raise RuntimeError("Unexpected application profile")
    with psycopg.connect(os.environ["DIRECT_DATABASE_URL"]) as cx:
        assert cx.info.host == "127.0.0.1" and cx.info.port == PORT
        assert Path(cx.execute("SHOW data_directory").fetchone()[0]).resolve() == local.PG
        assert cx.execute("SELECT max(version) FROM private.migrations").fetchone()[0] == 20
    if op == "stop":
        local.run("pg_ctl", "-D", local.PG, "-w", "stop")
        return
    if op == "pytest":
        import pytest

        sys.exit(pytest.main(["-q", "--tb=no"]))
    if op == "setup":
        from benchmarks.integration import offline
        from scripts import reference
        from scripts.catalog_reference import publish

        sys.addaudithook(offline)
        if not reference.FILE.is_file():
            raise RuntimeError("Pinned offline reference required")
        with contextlib.redirect_stdout(io.StringIO()):
            reference.seed()
        with psycopg.connect(os.environ["DIRECT_DATABASE_URL"]) as cx:
            publish(cx)
        return
    if op == "integration" and args in (
        ["grid33"],
        ["preparation33"],
        ["foundations33", "settings33", "briefing33"],
        ["findings33", "acceptance33"],
    ):
        module = "benchmarks.integration"
    elif op in {"cutoff", "worker", "retention"}:
        module = CHECKS + op
    else:
        raise ValueError("Unknown check")
    sys.argv = [module, *args]
    runpy.run_module(module, run_name="__main__", alter_sys=True)


if __name__ == "__main__":
    try:
        main()
    except (
        RuntimeError,
        OSError,
        ValueError,
        AssertionError,
        KeyError,
        psycopg.Error,
        subprocess.SubprocessError,
    ) as exc:
        print("Local regression failed", type(exc).__name__, getattr(exc, "sqlstate", None))
        sys.exit(2)
