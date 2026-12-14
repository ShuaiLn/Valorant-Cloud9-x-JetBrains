"""Private local storage. The preview does not import this module."""

import json
import os
import threading
from collections import Counter
from contextlib import contextmanager
from contextvars import ContextVar
from hashlib import sha1, sha256
from pathlib import Path
from random import random
from time import monotonic, sleep, time

import httpx
import zstandard as zstd
from filelock import FileLock, Timeout

from backend.config import require_starter, settings
from backend.credentials import credential

active_budget = ContextVar("coverage_budget", default=None)
REPO = "cloud9esports/stl-hackathon-2026-grid-starter"
RAW = "https://raw.githubusercontent.com/" + REPO + "/"
API = "https://api.github.com/repos/" + REPO


def save(path, data):
    path.parent.mkdir(exist_ok=True, parents=True)
    temp = path.with_name(path.name + ".tmp-" + os.urandom(6).hex())
    temp.write_text(json.dumps(data, separators=(",", ":")), encoding="utf8")
    temp.replace(path)


def read(path, default=None):
    try:
        return json.loads(path.read_bytes())
    except (OSError, ValueError):
        return default


def lock(path):
    return FileLock(str(path) + ".lock", timeout=180)


class IntegrityError(ValueError):
    pass


class SourceError(Exception):
    pass


def verify(path, blob, compressed=True):
    n = path.stat().st_size
    if n != blob["size"]:
        raise IntegrityError("Size mismatch")
    git = sha1(f"blob {n}\0".encode(), usedforsecurity=False)
    digest = sha256()
    stream = None
    with path.open("rb") as source:
        while buf := source.read(16384):
            digest.update(buf)
            git.update(buf)
            if compressed:
                while buf:
                    if stream is None or stream.eof:
                        stream = zstd.ZstdDecompressor(max_window_size=64 * 2**20).decompressobj()
                    stream.decompress(buf)
                    buf = stream.unused_data
    if git.hexdigest() != blob["sha"] or (compressed and (stream is None or not stream.eof)):
        raise IntegrityError("Invalid source")
    return digest.hexdigest()


class Store:
    def __init__(self, root=None, client=None, limits=None):
        require_starter()
        self.root = root or settings.root
        self.client = client or httpx.Client(
            headers={"User-Agent": "MatchRoom-Phase0", "Accept-Encoding": "identity"}
        )
        self.limits = limits or settings.limits
        self.stats = Counter()
        self.mutex = threading.Lock()
        self.failures = 0
        self.resume_at = 0
        for sub in (
            "temporary",
            "compressed/grid",
            "compressed/ability-supplements",
            "processed",
            "metadata",
            "manifests",
            "checkpoints",
        ):
            (self.root / sub).mkdir(parents=True, exist_ok=True)

    @contextmanager
    def download_slot(self):
        # File locks enforce the configured limit across the API and CLI processes.
        deadline = monotonic() + 180
        while monotonic() < deadline:
            for n in range(settings.downloads):
                slot = lock(self.root / "manifests" / f"download-{n}")
                try:
                    slot.acquire(timeout=0)
                except Timeout:
                    continue
                try:
                    yield
                finally:
                    slot.release()
                return
            sleep(0.1)
        raise SourceError("Download capacity unavailable")

    def count(self, **fields):
        with self.mutex:
            self.stats.update(fields)

    def request(self, url, headers=None, stream=False):
        if self.resume_at > time():
            raise SourceError("Source cooling down")
        headers = dict(headers or {})
        if url.startswith(API + "/") and credential("GITHUB_TOKEN"):
            headers["Authorization"] = "Bearer " + credential("GITHUB_TOKEN")
        attempts = 4 if stream else 3
        for i in range(attempts):
            delay = 0
            try:
                req = self.client.build_request(
                    "GET", url, headers=headers, timeout=60 if stream else 10
                )
                self.count(requests=1)
                r = self.client.send(req, stream=stream)
                if not stream:
                    self.count(bytes=len(r.content))
                if r.status_code in (200, 206, 304, 416):
                    self.failures = 0
                    return r
                r.close()
                if r.status_code in (401, 403, 404):
                    raise SourceError(f"Provider rejected request ({r.status_code})")
                if r.status_code == 429 or r.status_code >= 500:
                    retry = r.headers.get("Retry-After", "0")
                    if retry.isdigit():
                        delay = int(retry)
                    else:
                        from email.utils import parsedate_to_datetime

                        delay = max(0, parsedate_to_datetime(retry).timestamp() - time())
                else:
                    raise SourceError("Provider unavailable")
            except httpx.HTTPError:
                pass
            if i + 1 < attempts and delay <= 60:
                self.count(retries=1)
                sleep(max(delay, 2**i + random()))
            else:
                break
        self.failures += 1
        if self.failures >= 3 or delay > 60:
            self.resume_at = time() + max(60, delay)
        raise SourceError("Source retry limit")

    def trim(self, bucket, extra=0, protect=()):
        base = self.root / bucket
        cap = self.limits[bucket]
        if extra > cap:
            raise OSError("Object exceeds cache budget")
        with lock(base / ".budget"):
            paths = []
            for p in base.rglob("*"):
                if bucket == "temporary" and p.suffix != ".part":
                    continue
                if not p.is_file() or p.name.endswith((".lock", ".info")) or ".tmp-" in p.name:
                    continue
                try:
                    paths.append((p.stat().st_mtime, p, p.stat().st_size))
                except FileNotFoundError:
                    pass
            used = sum(s for _, _, s in paths)
            target = 0.75 * cap if used + extra >= 0.9 * cap else cap
            for modified, p, size in sorted(paths):
                stale = bucket == "temporary" and p.suffix == ".part" and modified < time() - 86400
                if p in protect or (not stale and used + extra <= target):
                    continue
                try:
                    with lock(p).acquire(timeout=0):
                        p.unlink(missing_ok=True)
                        Path(str(p) + ".info").unlink(missing_ok=True)
                        used -= size
                        self.count(evictions=1)
                except Timeout:
                    pass
            if used + extra > cap:
                raise OSError("Active files hold cache capacity")

    def meta(self, rev, blob):
        path = self.root / "metadata" / (blob["sha"] + ".csv")
        with lock(path):
            if path.exists():
                try:
                    verify(path, blob, False)
                    self.count(metadata_hits=1)
                    return path
                except IntegrityError:
                    path.unlink()
            r = self.request(RAW + rev + "/" + blob["path"])
            temp = path.with_suffix(".tmp")
            temp.write_bytes(r.content)
            verify(temp, blob, False)
            temp.replace(path)
            return path

    def path(self, blob):
        sub = "grid" if blob["path"].startswith("val/") else "ability-supplements"
        return self.root / "compressed" / sub / (blob["sha"] + ".zst")

    def transfer(self, rev, blob, part):
        meta = Path(str(part) + ".info")
        info = read(meta, {})
        n = part.stat().st_size if part.exists() else 0
        if n and (
            n >= blob["size"]
            or info.get("sha") != blob["sha"]
            or not info.get("etag")
            or part.stat().st_mtime < time() - 86400
            or info.get("received") != n
            or sha256(part.read_bytes()).hexdigest() != info.get("digest")
        ):
            part.unlink()
            n = 0
            self.count(restarts=1)
        headers = {"Range": f"bytes={n}-", "If-Range": info["etag"]} if n else {}
        r = self.request(RAW + rev + "/" + blob["path"], headers, stream=True)
        try:
            etag = r.headers.get("etag")
            if r.status_code == 416 or (
                r.status_code == 206
                and (
                    not n
                    or etag != info.get("etag")
                    or r.headers.get("content-range") != f"bytes {n}-{blob['size'] - 1}/{blob['size']}"
                )
            ):
                part.unlink(missing_ok=True)
                self.count(restarts=1)
                raise IntegrityError("Invalid range or ETag")
            if r.status_code == 200 and n:
                n = 0
                self.count(restarts=1)
            if n:
                self.count(resumed_bytes=n)
            with part.open("ab" if n else "wb") as f:
                for chunk in r.iter_bytes(32768):
                    if budget := active_budget.get():
                        budget.charge(download=len(chunk), storage=len(chunk))
                    self.count(bytes=len(chunk), source_bytes=len(chunk))
                    if f.tell() + len(chunk) > blob["size"]:
                        raise IntegrityError("Oversized source")
                    f.write(chunk)
        finally:
            r.close()
            if part.exists():
                save(
                    meta,
                    {
                        "sha": blob["sha"],
                        "etag": r.headers.get("etag"),
                        "received": part.stat().st_size,
                        "digest": sha256(part.read_bytes()).hexdigest(),
                    },
                )

    @contextmanager
    def acquire(self, rev, blob):
        require_starter()
        path = self.path(blob)
        marker = Path(str(path) + ".info")
        with lock(path):
            if path.exists():
                try:
                    # A verified Git blob and its SHA-256 marker avoid another decode on reuse.
                    if verify(path, blob, False) != read(marker, {}).get("digest"):
                        raise IntegrityError()
                except IntegrityError:
                    path.unlink()
                    self.count(corrupt=1)
            if not path.exists():
                part = self.root / "temporary" / (blob["sha"] + ".part")
                with self.download_slot(), lock(part):
                    self.trim(
                        "temporary",
                        max(0, blob["size"] - (part.stat().st_size if part.exists() else 0)),
                        [part],
                    )
                    for attempt in range(4):
                        try:
                            self.transfer(rev, blob, part)
                            if part.stat().st_size < blob["size"]:
                                raise httpx.ReadError("Partial")
                            digest = verify(part, blob)
                            break
                        except (httpx.HTTPError, IntegrityError, zstd.ZstdError) as exc:
                            if not isinstance(exc, httpx.HTTPError):
                                part.unlink(missing_ok=True)
                            if attempt == 3:
                                raise SourceError("Download verification failed") from None
                            self.count(retries=1)
                            sleep(0.25 * 2**attempt + random() * 0.1)
                    with lock(self.root / "compressed" / ".promotion"):
                        self.trim("compressed", blob["size"])
                        part.replace(path)
                        save(marker, {"digest": digest, "revision": rev})
                    Path(str(part) + ".info").unlink(missing_ok=True)
                    self.count(downloads=1)
            else:
                self.count(hits=1)
            path.touch()
            yield path
