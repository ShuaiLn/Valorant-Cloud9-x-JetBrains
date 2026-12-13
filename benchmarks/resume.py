"""Interrupt a real response and verify a new request starts at the committed byte."""

from pathlib import Path
from tempfile import TemporaryDirectory

from analytics.index import Index
from analytics.store import RAW, Store, save, sha256
from backend.metrics import measurement


def run():
    idx = Index()
    blob = idx.blobs(idx.candidates("Cloud9")[0])[0]
    with TemporaryDirectory(dir=idx.store.root / "temporary") as folder:
        s = Store(Path(folder))
        part = s.root / "temporary" / (blob["sha"] + ".part")
        r = s.request(RAW + idx.rev + "/" + blob["path"], stream=True)
        try:
            prefix = next(r.iter_bytes(65536))
            part.write_bytes(prefix)
            save(
                Path(str(part) + ".info"),
                {
                    "sha": blob["sha"],
                    "received": len(prefix),
                    "etag": r.headers["etag"],
                    "digest": sha256(prefix).hexdigest(),
                },
            )
        finally:
            r.close()
        with measurement() as result, s.acquire(idx.rev, blob) as verified:
            assert verified.stat().st_size == blob["size"]
        print(result, s.stats, flush=True)
        assert s.stats["resumed_bytes"] == len(prefix) and s.stats["source_bytes"] == blob["size"] - len(
            prefix
        )


if __name__ == "__main__":
    run()
