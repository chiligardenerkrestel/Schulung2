"""SQLite-Zugriff: Verbindungen, PRAGMAs, Transaktionen und Migrationen.

Kein ORM — rohes SQL (siehe .claude/rules/backend/tech-stack.md). Schreibende
Zugriffe laufen über :func:`transaction` (``BEGIN IMMEDIATE``), damit die
Prüfung-und-Einfügen-Sequenz gegen Doppelbuchungen atomar ist (QS-2). Lesende
Zugriffe profitieren vom WAL-Modus (QS-1).
"""

from __future__ import annotations

import sqlite3
from collections.abc import Iterator
from contextlib import contextmanager
from pathlib import Path

from app.core.config import get_db_path

MIGRATIONS_DIR = Path(__file__).resolve().parent / "migrations"


def connect() -> sqlite3.Connection:
    """Öffnet eine Verbindung im Autocommit-Modus mit den nötigen PRAGMAs."""
    path = get_db_path()
    path.parent.mkdir(parents=True, exist_ok=True)
    # isolation_level=None → Autocommit; Transaktionen steuern wir explizit.
    conn = sqlite3.connect(path, isolation_level=None)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")  # QS-1: nebenläufige Lesezugriffe
    conn.execute("PRAGMA foreign_keys=ON")
    conn.execute("PRAGMA busy_timeout=5000")
    return conn


@contextmanager
def read_connection() -> Iterator[sqlite3.Connection]:
    """Verbindung für lesende Zugriffe."""
    conn = connect()
    try:
        yield conn
    finally:
        conn.close()


@contextmanager
def transaction() -> Iterator[sqlite3.Connection]:
    """Schreib-Transaktion mit ``BEGIN IMMEDIATE`` (serialisiert Schreiber, QS-2)."""
    conn = connect()
    try:
        conn.execute("BEGIN IMMEDIATE")
        yield conn
        conn.execute("COMMIT")
    except Exception:
        conn.execute("ROLLBACK")
        raise
    finally:
        conn.close()


def run_migrations() -> None:
    """Wendet alle noch nicht angewandten SQL-Migrationen der Reihe nach an (QS-4)."""
    conn = connect()
    try:
        conn.execute(
            "CREATE TABLE IF NOT EXISTS schema_migrations ("
            " version TEXT PRIMARY KEY,"
            " applied_at TEXT NOT NULL DEFAULT (datetime('now')))"
        )
        applied = {row["version"] for row in conn.execute("SELECT version FROM schema_migrations")}
        for sql_file in sorted(MIGRATIONS_DIR.glob("*.sql")):
            if sql_file.name in applied:
                continue
            conn.executescript(sql_file.read_text(encoding="utf-8"))
            conn.execute("INSERT INTO schema_migrations (version) VALUES (?)", (sql_file.name,))
    finally:
        conn.close()
