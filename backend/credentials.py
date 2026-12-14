"""Backend-only provider configuration. Optional invalid values act as absent."""

import logging
import os
from urllib.parse import quote, quote_plus

NAMES = (
    "GRID_API_KEY",
    "CITO_API_KEY",
    "OPENAI_API_KEY",
    "YOUTUBE_API_KEY",
    "GITHUB_TOKEN",
    "CHIRO_API_KEY",
)


def credential(name):
    if name not in NAMES:
        raise ValueError("Unsupported integration")
    value = os.getenv(name, "")
    return (
        value
        if 0 < len(value) <= 4096
        and value.isascii()
        and value.isprintable()
        and not any(c.isspace() for c in value)
        else None
    )


def contains_secret(payload: bytes):
    for key in NAMES:
        value = credential(key)
        if value and any(
            s.encode() in payload for s in {value, quote(value, safe=""), quote_plus(value)}
        ):
            return True
    return False


class SafeLog(logging.Filter):
    def filter(self, record):
        if record.exc_info or contains_secret(record.getMessage().encode()):
            record.msg, record.args, record.exc_info, record.exc_text = (
                "Service diagnostic withheld",
                (),
                None,
                None,
            )
        return True


for name in (
    "httpx",
    "httpcore",
    "uvicorn.error",
    "uvicorn.access",
    "match_room",
    "sqlalchemy.engine.Engine",
):
    logger = logging.getLogger(name)
    logger.addFilter(SafeLog())
    if name in ("httpx", "httpcore"):
        logger.setLevel(logging.WARNING)
