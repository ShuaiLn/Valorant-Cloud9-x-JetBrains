import json
import logging
import threading
import time
from contextlib import contextmanager

import psutil


def audit(event, **fields):
    # Allowlist only event names and numeric fields. Never stringify exceptions or requests.
    safe = {
        key: value
        for key, value in fields.items()
        if key in {"elapsed_s", "cpu_s", "rss_bytes", "bytes", "count", "status"}
        and type(value) in {int, float}
    }
    safe["event"] = (
        event if event in ("ready", "unavailable", "failed", "acquired", "processed") else "unknown"
    )
    logging.getLogger("match_room").info(json.dumps(safe, allow_nan=False))


@contextmanager
def measurement():
    proc = psutil.Process()
    result = {"rss_bytes": proc.memory_info().rss, "bytes": 0}
    stop = threading.Event()

    def sample():
        while not stop.wait(0.02):
            result["rss_bytes"] = max(result["rss_bytes"], proc.memory_info().rss)

    thread = threading.Thread(target=sample, daemon=True)
    thread.start()
    start, cpu = time.perf_counter(), time.process_time()
    try:
        yield result
    finally:
        result.update(
            elapsed_s=round(time.perf_counter() - start, 6), cpu_s=round(time.process_time() - cpu, 6)
        )
        stop.set()
        thread.join()
        result["rss_bytes"] = max(result["rss_bytes"], proc.memory_info().rss)
