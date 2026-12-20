"""Defensive scan of release inputs and Git objects. Print counts only."""

import hashlib
import re
import subprocess
from pathlib import Path
from zipfile import ZipFile

from scripts.artifacts import check, private_values
from scripts.package import ROOT, sources
from scripts.validate import LEAK, require

BUNDLE = ROOT / "phase2-preview-inputs.zip"
BLOCKED = re.compile(
    r"(?i)(?:^|/)(?:\.env(?:\..*)?|.*\.(?:zst|pack|private|duckdb|cp|pem|pfx|sqlitedb|cursor))$"
)
KEY = re.compile(
    rb"(?:sk-(?:proj-)?|gh[pousr]_|github_pat_)[A-Za-z0-9_-]{25,}|-----BEGIN [A-Z ]*PRIVATE KEY-----"
)


def public_index():
    files = {f.as_posix(): f for f in sources()}
    require(not any(BLOCKED.search(name) for name in files), "Unsafe input")
    require(
        not {"backend/practice.py", "analytics/practice.py", "backend/history.py"} & files.keys(),
        "Local-only path",
    )
    check(BUNDLE)
    with ZipFile(BUNDLE) as z:
        require(z.testzip() is None, "Invalid input archive")
        digest = hashlib.sha256()
        for name in sorted(files):
            digest.update(name.encode() + b"\0" + hashlib.sha256(z.read(name)).digest())
    return digest.hexdigest()


def local_storage(inspect):
    """Read-only local scan of the application schema, including rows outside one code's RLS view."""
    import psycopg
    from dotenv import dotenv_values
    from psycopg import sql

    from scripts.local import CONF, PG
    from scripts.local import ROOT as data

    url = dotenv_values(CONF, interpolate=False)["DIRECT_DATABASE_URL"]
    params = psycopg.conninfo.conninfo_to_dict(url)
    require(
        params["host"] == "127.0.0.1" and params["dbname"] == "match_room", "Local database required"
    )
    count = 0
    with psycopg.connect(url, connect_timeout=3) as db:
        db.execute("SET TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY")
        db.execute("SET LOCAL statement_timeout='10s'")
        require(Path(db.execute("SHOW data_directory").fetchone()[0]).samefile(PG), "Wrong database")
        tables = db.execute("SELECT tablename FROM pg_tables WHERE schemaname='private'").fetchall()
        for (table,) in tables:
            with db.cursor(name="phase8") as stream:
                stream.itersize = 32
                stream.execute(
                    sql.SQL("SELECT row_to_json(t)::text FROM private.{} AS t").format(
                        sql.Identifier(table)
                    )
                )
                for (row,) in stream:
                    inspect(row.encode())
                    count += 1
        policies = db.execute("SELECT count(*) FROM pg_policies WHERE schemaname='private'").fetchone()[
            0
        ]
    logs = list((data / "logs").glob("*.log"))
    for log in logs:
        with log.open("rb") as f:
            for line in f:
                inspect(line)
    print("Local tables", len(tables), "rows", count, "policies", policies, "logs", len(logs))


def scan():
    values = set(private_values())
    require(all(len(v) >= 8 for v in values), "Check private scan scope")
    literals = re.compile(b"|".join(re.escape(s) for s in values))

    def inspect(data):
        require(not literals.search(data) and not KEY.search(data), "Credential review required")

    local_storage(inspect)
    files = (
        subprocess.check_output(["git", "ls-files", "-z", "--cached", "--others", "--exclude-standard"])
        .decode()
        .strip("\0")
        .split("\0")
    )
    for name in files:
        require(not BLOCKED.search(name) or name == ".env.example", "Restricted file in work tree")
        inspect(Path(name).read_bytes())
    objects = subprocess.check_output(["git", "--no-lazy-fetch", "rev-list", "--objects", "--all"])
    ids = []
    for line in objects.splitlines():
        oid, _, name = line.partition(b" ")
        name = name.decode("utf8", "replace")
        require(not BLOCKED.search(name) or name == ".env.example", "Restricted file in history")
        ids.append(oid)
    with subprocess.Popen(
        ["git", "--no-lazy-fetch", "cat-file", "--batch"], stdin=subprocess.PIPE, stdout=subprocess.PIPE
    ) as proc:
        for oid in ids:
            proc.stdin.write(oid + b"\n")
            proc.stdin.flush()
            key, kind, size = proc.stdout.readline().split()
            require(key == oid, "Incomplete history")
            data = proc.stdout.read(int(size))
            require(proc.stdout.read(1) == b"\n", "Truncated object")
            if kind != b"tree":
                inspect(data)
        proc.stdin.close()
        require(proc.wait() == 0, "Object scan failed")
    for p in Path("frontend/dist").rglob("*"):
        if p.is_file():
            require(p.suffix != ".map", "Review client source maps")
            data = p.read_bytes()
            inspect(data)
            require(not re.search(LEAK, data.decode("utf8")), "Review client setting")
    print("Workspace files", len(files), "Git objects", len(ids), "candidate", public_index())


if __name__ == "__main__":
    scan()
