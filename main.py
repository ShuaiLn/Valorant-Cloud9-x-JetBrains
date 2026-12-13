"""PyCharm launch target. Run scripts.local setup once before starting."""

if __name__ == "__main__":
    import uvicorn

    uvicorn.run("backend.app:app", host="127.0.0.1", port=8042, access_log=False, log_level="warning")
