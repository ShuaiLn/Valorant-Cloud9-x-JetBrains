"""Check local outputs against the release allowlist and private local configuration."""

import subprocess
from pathlib import Path
from zipfile import ZipFile

from dotenv import dotenv_values

from scripts.local import CONF, ROOT
from scripts.package import sources


def private_values():
    forbidden = [
        value.encode()
        for name, value in dotenv_values(CONF, interpolate=False).items()
        if value
        and name.endswith(("SECRET", "PEPPER", "TOKEN", "KEY", "DATABASE_URL", "HASH", "PROTECTION"))
    ]
    preview = Path(".env.preview.local")
    if preview.exists():
        from urllib.parse import urlsplit

        env = dotenv_values(preview, interpolate=False)
        forbidden.extend(
            value.encode()
            for key, value in env.items()
            if value
            and key.endswith(("SECRET", "PEPPER", "KEY", "TOKEN", "CODE", "DATABASE_URL", "DIRECT_URL"))
        )
        forbidden.extend(
            urlsplit(value).password.encode()
            for value in env.values()
            if value and value.startswith("postgresql://") and urlsplit(value).password
        )
    forbidden.extend(f.read_bytes().strip() for f in ROOT.glob("*.private"))
    if not forbidden or not all(forbidden):
        raise ValueError("Local configuration incomplete")
    return forbidden


def check(bundle=None):
    forbidden = private_values()
    dist = Path("frontend/dist")
    files = [f for f in dist.rglob("*") if f.is_file()]
    if not (dist / "index.html").is_file() or not any(f.suffix == ".js" for f in files):
        raise ValueError("Build frontend first")
    for path in files:
        data = path.read_bytes()
        if any(v in data for v in forbidden) or b"DISPATCH_SIGNING_SECRET" in data:
            raise ValueError("Private setting in frontend")
    with ZipFile(bundle or ROOT / "cache/phase2-preview-inputs.zip") as archive:
        paths = {f.as_posix(): f for f in sources()}
        if set(archive.namelist()) != paths.keys() or len(archive.namelist()) != len(paths):
            raise ValueError("Archive allowlist mismatch")
        for name, f in paths.items():
            data = archive.read(name)
            if data != f.read_bytes() or any(v in data for v in forbidden):
                raise ValueError("Stale or unsafe preview input")
    if Path(".git").is_dir():
        examples = [
            ".env",
            ".env.local",
            ".env.preview.local",
            "local.private",
            "processed/test.pack",
            "source.zst",
            "test.cp",
            "temporary/test.part",
            "frontend/dist/index.html",
            "frontend/node_modules/test.js",
        ]
        ignored = subprocess.run(
            ["git", "check-ignore", "--no-index", "--", *examples],
            capture_output=True,
            check=True,
            text=True,
        ).stdout.splitlines()
        if set(ignored) != set(examples):
            raise ValueError("Private paths missing from Git exclusions")
    print("Verified", len(files), "frontend files and", len(paths), "preview inputs")


if __name__ == "__main__":
    check()
