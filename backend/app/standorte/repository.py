"""SQL-Zugriff für Standorte (einziger Ort für SQL im Feature-Modul)."""

from __future__ import annotations

import sqlite3

from app.db import read_connection


def waehle_alle() -> list[sqlite3.Row]:
    with read_connection() as conn:
        rows: list[sqlite3.Row] = conn.execute(
            "SELECT id, name, land FROM standorte ORDER BY name"
        ).fetchall()
    return rows


def waehle(standort_id: str) -> sqlite3.Row | None:
    with read_connection() as conn:
        row: sqlite3.Row | None = conn.execute(
            "SELECT id, name, land FROM standorte WHERE id = ?", (standort_id,)
        ).fetchone()
    return row
