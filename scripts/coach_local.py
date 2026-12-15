"""Opt-in local server. Reuse the isolated 2F model environment without probing it."""

import uvicorn

from scripts.provider_check import configure

if __name__ == "__main__":
    try:
        configure("models")
    except PermissionError:
        print("OpenAI unavailable. Deterministic reports remain enabled.")
    uvicorn.run("backend.app:app", host="127.0.0.1", port=8042, access_log=False, log_level="warning")
