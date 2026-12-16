"""Clean install and failure injection on a disposable loopback cluster only."""

import secrets
import socket
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

import psycopg

from scripts.local import BIN, ROOT
from scripts.validate import require


def cluster():
    with TemporaryDirectory(dir=ROOT / "temporary") as folder:
        root = Path(folder)
        pg = root / "cluster"
        secret = secrets.token_urlsafe()
        password = root / "setup.private"
        password.write_text(secret, encoding="ascii")
        with socket.socket() as sock:
            sock.bind(("127.0.0.1", 0))
            port = sock.getsockname()[1]

        def command(name, *args):
            subprocess.run(
                [BIN / (name + ".exe"), "-D", pg, *args],
                check=True,
                stdin=subprocess.DEVNULL,
                stdout=subprocess.DEVNULL,
            )

        command(
            "initdb",
            "-U",
            "match_admin",
            "-A",
            "scram-sha-256",
            "--encoding=UTF8",
            "--locale=C",
            "--pwfile=" + str(password),
        )
        password.unlink()
        with (pg / "postgresql.conf").open("a", encoding="ascii") as out:
            out.write(f"\nport={port}\nlisten_addresses='127.0.0.1'\nlog_min_error_statement=panic\n")
        params = {
            "host": "127.0.0.1",
            "port": port,
            "user": "match_admin",
            "password": secret,
            "connect_timeout": 3,
            "autocommit": True,
        }

        def connect(name):
            return psycopg.connect(**params, dbname=name)

        command("pg_ctl", "-l", root / "postgres.log", "-w", "start")
        try:
            with connect("postgres") as db:
                require(
                    Path(db.execute("SHOW data_directory").fetchone()[0]).samefile(pg), "Wrong cluster"
                )
                db.execute("CREATE ROLE match_app LOGIN")
                db.execute("CREATE DATABASE match_room")
            with connect("match_room") as db:

                def sql(n, way="up"):
                    return Path(f"database/{n:03}.{way}.sql").read_text(encoding="utf8")

                def apply(n):
                    db.execute(sql(n))
                    db.execute("INSERT INTO private.migrations(version) VALUES(%s)", (n,))

                with db.transaction():
                    for n in range(1, 17):
                        apply(n)
                    db.execute("""INSERT INTO private.results(digest,payload)
                                  VALUES ('control','{"eligible": true}')""")
                try:
                    with db.transaction():
                        apply(17)
                        db.execute("SELECT 1/0")
                except psycopg.errors.DivisionByZero:
                    pass
                require(
                    db.execute("SELECT max(version) FROM private.migrations").fetchone() == (16,),
                    "Failed migration advanced",
                )
                require(
                    db.execute("SELECT to_regprocedure('private.worker_environment()')").fetchone()
                    == (None,),
                    "Failed migration leaked",
                )
                with db.transaction():
                    apply(17)
                policies = db.execute(
                    "SELECT count(*) FROM pg_policies WHERE schemaname='private'"
                ).fetchone()
                with db.transaction():
                    db.execute(sql(17, "down"))
                    db.execute("DELETE FROM private.migrations WHERE version=17")
                with db.transaction():
                    apply(17)
                require(
                    db.execute("SELECT count(*) FROM pg_policies WHERE schemaname='private'").fetchone()
                    == policies,
                    "Policy drift",
                )
                require(
                    db.execute("SELECT private.worker_environment()").fetchone() == ("local",),
                    "Wrong lane",
                )
                require(
                    db.execute("SELECT payload FROM private.results WHERE digest='control'").fetchone()
                    == ({"eligible": True},),
                    "Lost committed result",
                )
                print(
                    "Installed 001-017, failed migration isolated, local down/up passed, policies",
                    policies[0],
                )
        finally:
            command("pg_ctl", "-w", "stop", "-m", "fast")
        try:
            connect("match_room").close()
        except psycopg.OperationalError:
            print("Stopped cluster unavailable as expected")
        else:
            raise RuntimeError("Unexpected listener")


if __name__ == "__main__":
    cluster()
