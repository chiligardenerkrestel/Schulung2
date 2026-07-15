"""SQL-Zugriff für Konferenzräume (einziger Ort für SQL im Feature-Modul)."""

from __future__ import annotations

import sqlite3
from collections.abc import Sequence
from typing import Any

from app.db import read_connection

_SELECT = "SELECT id, standort_id, name, kapazitaet, etage, raumnummer FROM raeume"


def waehle_raeume(
    standort_id: str | None,
    min_kapazitaet: int | None,
    ausstattung: Sequence[str],
) -> list[sqlite3.Row]:
    """Räume, gefiltert nach Standort, Mindestkapazität und (allen) Ausstattungsmerkmalen."""
    klauseln: list[str] = []
    params: list[Any] = []
    if standort_id is not None:
        klauseln.append("standort_id = ?")
        params.append(standort_id)
    if min_kapazitaet is not None:
        klauseln.append("kapazitaet >= ?")
        params.append(min_kapazitaet)
    if ausstattung:
        platzhalter = ",".join("?" for _ in ausstattung)
        # Raum muss ALLE angeforderten Merkmale besitzen (CLVN-005/013).
        klauseln.append(
            f"(SELECT COUNT(*) FROM raum_ausstattung ra "
            f"WHERE ra.raum_id = raeume.id AND ra.merkmal IN ({platzhalter})) = ?"
        )
        params.extend(ausstattung)
        params.append(len(ausstattung))
    sql = _SELECT
    if klauseln:
        sql += " WHERE " + " AND ".join(klauseln)
    sql += " ORDER BY name"
    with read_connection() as conn:
        rows: list[sqlite3.Row] = conn.execute(sql, params).fetchall()
    return rows


def waehle_raum(raum_id: str) -> sqlite3.Row | None:
    with read_connection() as conn:
        row: sqlite3.Row | None = conn.execute(_SELECT + " WHERE id = ?", (raum_id,)).fetchone()
    return row


def waehle_ausstattung(raum_ids: list[str]) -> list[sqlite3.Row]:
    """Ausstattungsmerkmale (raum_id, merkmal) für mehrere Räume auf einmal."""
    if not raum_ids:
        return []
    platzhalter = ",".join("?" for _ in raum_ids)
    with read_connection() as conn:
        rows: list[sqlite3.Row] = conn.execute(
            f"SELECT raum_id, merkmal FROM raum_ausstattung "
            f"WHERE raum_id IN ({platzhalter}) ORDER BY merkmal",
            raum_ids,
        ).fetchall()
    return rows
