"""ASGI entrypoint for Vercel Preview and Production."""

from backend.app import app

__all__ = ["app"]
