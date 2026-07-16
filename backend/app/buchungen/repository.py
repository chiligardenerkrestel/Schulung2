"""SQL-Zugriff für Buchungen (einziger Ort für SQL im Feature-Modul)."""

from __future__ import annotations

import sqlite3
from typing import Any

from app.db import read_connection

_SELECT = (
    "SELECT b.id, b.raum_id, r.standort_id, b.datum, b.start, b.ende, b.titel, b.notiz, "
    "b.gruppe_id FROM buchungen b JOIN raeume r ON r.id = b.raum_id"
)


def waehle_alle(standort_id: str | None, datum: str | None) -> list[sqlite3.Row]:
    klauseln: list[str] = []
    params: list[Any] = []
    if standort_id is not None:
        klauseln.append("r.standort_id = ?")
        params.append(standort_id)
    if datum is not None:
        klauseln.append("b.datum = ?")
        params.append(datum)
    sql = _SELECT
    if klauseln:
        sql += " WHERE " + " AND ".join(klauseln)
    sql += " ORDER BY b.datum, b.start"
    with read_connection() as conn:
        rows: list[sqlite3.Row] = conn.execute(sql, params).fetchall()
    return rows


def waehle(buchung_id: str) -> sqlite3.Row | None:
    with read_connection() as conn:
        row: sqlite3.Row | None = conn.execute(
            _SELECT + " WHERE b.id = ?", (buchung_id,)
        ).fetchone()
    return row


def waehle_gruppe(gruppe_id: str) -> list[sqlite3.Row]:
    """Alle Buchungen einer Sammelbuchung (CLVN-028)."""
    with read_connection() as conn:
        rows: list[sqlite3.Row] = conn.execute(
            _SELECT + " WHERE b.gruppe_id = ? ORDER BY r.standort_id, b.start", (gruppe_id,)
        ).fetchall()
    return rows


def belegungen(raum_ids: list[str]) -> list[sqlite3.Row]:
    """Belegungen (datum/start/ende/titel) für mehrere Räume auf einmal."""
    if not raum_ids:
        return []
    platzhalter = ",".join("?" for _ in raum_ids)
    with read_connection() as conn:
        rows: list[sqlite3.Row] = conn.execute(
            f"SELECT raum_id, datum, start, ende, titel FROM buchungen "
            f"WHERE raum_id IN ({platzhalter}) ORDER BY datum, start",
            raum_ids,
        ).fetchall()
    return rows


def ueberlappungen(
    conn: sqlite3.Connection,
    raum_id: str,
    datum: str,
    start: str,
    ende: str,
    ausser_id: str | None = None,
) -> list[sqlite3.Row]:
    """Bestehende Buchungen, die sich mit [start, ende) überschneiden.

    Zeiten sind nullgepolsterte "HH:MM"-Strings → lexikografischer Vergleich
    entspricht der chronologischen Ordnung. Überschneidung (halboffen):
    existing.start < neu.ende AND neu.start < existing.ende.
    """
    sql = (
        "SELECT datum, start, ende, titel FROM buchungen "
        "WHERE raum_id = ? AND datum = ? AND start < ? AND ? < ende"
    )
    params: list[Any] = [raum_id, datum, ende, start]
    if ausser_id is not None:
        sql += " AND id != ?"
        params.append(ausser_id)
    sql += " ORDER BY start"
    rows: list[sqlite3.Row] = conn.execute(sql, params).fetchall()
    return rows


def fuege_ein(
    conn: sqlite3.Connection,
    buchung_id: str,
    raum_id: str,
    datum: str,
    start: str,
    ende: str,
    titel: str,
    notiz: str | None,
    gruppe_id: str | None = None,
) -> None:
    conn.execute(
        "INSERT INTO buchungen (id, raum_id, datum, start, ende, titel, notiz, gruppe_id) "
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        (buchung_id, raum_id, datum, start, ende, titel, notiz, gruppe_id),
    )


def aktualisiere(
    conn: sqlite3.Connection,
    buchung_id: str,
    raum_id: str,
    datum: str,
    start: str,
    ende: str,
    titel: str,
    notiz: str | None,
) -> None:
    conn.execute(
        "UPDATE buchungen SET raum_id = ?, datum = ?, start = ?, ende = ?, titel = ?, notiz = ? "
        "WHERE id = ?",
        (raum_id, datum, start, ende, titel, notiz, buchung_id),
    )


def loesche(conn: sqlite3.Connection, buchung_id: str) -> int:
    """Löscht eine Buchung; gibt die Anzahl gelöschter Zeilen zurück.

    Schreibend — der Aufrufer stellt die Transaktion (``transaction()``) bereit.
    """
    cursor = conn.execute("DELETE FROM buchungen WHERE id = ?", (buchung_id,))
    return cursor.rowcount
