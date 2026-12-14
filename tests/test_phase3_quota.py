from concurrent.futures import ThreadPoolExecutor
from uuid import uuid4

from backend import providers
from backend.auth import transaction


def test_cito_check_deduplicates_before_network(monkeypatch):
    key = "test:" + str(uuid4())
    monkeypatch.setattr(providers, "CHECK_KEY", key)
    try:
        with ThreadPoolExecutor(2) as pool:
            assert sorted(pool.map(lambda _: providers.claim_check(), range(2))) == [False, True]
        assert providers.claim_check() is False
    finally:
        with transaction() as db:
            db.execute("DELETE FROM private.data_sources WHERE name=%s", (key,))
