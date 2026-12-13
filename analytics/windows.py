"""Stable cursor over observations supplied by each source adapter."""


def window(rows, start, end, cursor=0, limit=100):
    if end < start or cursor < 0 or limit < 1:
        raise ValueError("Invalid window")
    selected = sorted(
        (row for row in rows if start <= row["ms"] <= end),
        key=lambda row: (
            row.get("session", 0),
            row["ms"],
            row.get("sequence", 0),
            row.get("ordinal", 0),
            row.get("id", ""),
        ),
    )
    page = selected[cursor : cursor + limit]
    return {
        "observations": page,
        "next": cursor + len(page) if len(selected) > cursor + len(page) else None,
        "start": start,
        "end": end,
    }
