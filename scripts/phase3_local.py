"""Explicit local launch with the private YouTube configuration only."""

import uvicorn

from scripts.provider_check import configure

if __name__ == "__main__":
    try:
        configure("video")
    except PermissionError:
        print("Video discovery unavailable. Existing links remain enabled.")
    uvicorn.run("backend.app:app", host="127.0.0.1", port=8042, access_log=False, log_level="warning")
