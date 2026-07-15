"""Pytest-Fixtures: isolierte SQLite-Datenbank je Test."""

from collections.abc import Iterator

import pytest
from _pytest.monkeypatch import MonkeyPatch
from fastapi.testclient import TestClient

from app.db import run_migrations
from app.main import app


@pytest.fixture(autouse=True)
def frische_db(
    tmp_path_factory: pytest.TempPathFactory, monkeypatch: MonkeyPatch
) -> Iterator[None]:
    db_pfad = tmp_path_factory.mktemp("db") / "test.db"
    monkeypatch.setenv("CALVIN_DB_PATH", str(db_pfad))
    run_migrations()
    yield


@pytest.fixture
def client() -> TestClient:
    return TestClient(app)
