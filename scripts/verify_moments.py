"""Check both full series, the matched digest and the ordered snapshot samples."""

from scripts.validate import require
from scripts.verify_device import verify


def moments(name="moments"):
    records = verify(name)
    for env in ("local", "preview"):
        r = records[env]
        require(
            r["killCount"] == 440 and len(r["costs"]) == 20 and sorted(r["costs"])[18] < 500,
            "Kill index or snapshot p95",
        )
        print(
            env,
            r["costs"][18],
            r["maxBytes"],
            r["memory"],
            r["medianMs"],
            r["processTreeCpu"],
            r["processTreeRss"],
        )
    return records


if __name__ == "__main__":
    moments()
