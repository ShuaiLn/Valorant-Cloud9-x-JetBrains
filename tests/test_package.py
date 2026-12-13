import os
import subprocess
import sys

from scripts.package import sources


def test_preview_files_and_entrypoint():
    assert all("history.py" not in str(f) for f in sources())
    env = {
        **os.environ,
        "VERCEL": "1",
        "VERCEL_ENV": "preview",
        "APP_ENV": "preview",
        "APP_BASE_URL": "https://preview.example.org",
        "DATABASE_URL": "postgresql://localhost/test?sslmode=require",
        "SESSION_SECRET": "s" * 32,
        "ACCESS_CODE_PEPPER": "p" * 32,
        "DISPATCH_SIGNING_SECRET": "d" * 32,
    }
    subprocess.run(
        [
            sys.executable,
            "-B",
            "-c",
            "from api.index import app;import sys;assert 'analytics.stream' not in sys.modules;assert 'backend.history' not in sys.modules",
        ],
        env=env,
        check=True,
    )
