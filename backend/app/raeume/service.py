"""Fachlogik für Konferenzräume: Filtern, Details, Verfügbarkeit."""

from __future__ import annotations

import sqlite3
from collections.abc import Sequence
from datetime import date

from app.buchungen import service as buchungen_service
from app.core.errors import RessourceNichtGefunden
from app.raeume import repository
from app.raeume.schemas import Belegung, Raum, Verfuegbarkeitsergebnis


def _ausstattung_map(raum_ids: list[str]) -> dict[str, list[str]]:
    ergebnis: dict[str, list[str]] = {raum_id: [] for raum_id in raum_ids}
    for row in repository.waehle_ausstattung(raum_ids):
        ergebnis[str(row["raum_id"])].append(str(row["merkmal"]))
    return ergebnis


def _baue_raum(
    row: sqlite3.Row,
    ausstattung_map: dict[str, list[str]],
    belegungen_map: dict[str, list[Belegung]],
    heute: str,
) -> Raum:
    raum_id = str(row["id"])
    belegungen = belegungen_map.get(raum_id, [])
    # Tages-Snapshot: belegt, wenn heute mindestens eine Belegung existiert.
    status = "belegt" if any(b.datum == heute for b in belegungen) else "verfuegbar"
    return Raum.model_validate(
        {
            "id": raum_id,
            "standort_id": str(row["standort_id"]),
            "name": str(row["name"]),
            "kapazitaet": int(row["kapazitaet"]),
            "ausstattung": ausstattung_map.get(raum_id, []),
            "etage": str(row["etage"]),
            "raumnummer": str(row["raumnummer"]),
            "status": status,
            "belegungen": belegungen,
        }
    )


def liste(
    standort_id: str | None = None,
    min_kapazitaet: int | None = None,
    ausstattung: Sequence[str] = (),
) -> list[Raum]:
    """CLVN-003/004/005: Räume eines Standorts, gefiltert nach Kapazität und Ausstattung."""
    rows = repository.waehle_raeume(standort_id, min_kapazitaet, ausstattung)
    raum_ids = [str(row["id"]) for row in rows]
    ausstattung_map = _ausstattung_map(raum_ids)
    belegungen_map = buchungen_service.belegungen_fuer_raeume(raum_ids)
    heute = date.today().isoformat()
    return [_baue_raum(row, ausstattung_map, belegungen_map, heute) for row in rows]


def finde(raum_id: str) -> Raum:
    """CLVN-006: Details eines einzelnen Raums."""
    row = repository.waehle_raum(raum_id)
    if row is None:
        raise RessourceNichtGefunden("Raum", raum_id)
    ausstattung_map = _ausstattung_map([raum_id])
    belegungen_map = buchungen_service.belegungen_fuer_raeume([raum_id])
    return _baue_raum(row, ausstattung_map, belegungen_map, date.today().isoformat())


def verfuegbarkeit(raum_id: str, datum: str, start: str, ende: str) -> Verfuegbarkeitsergebnis:
    """CLVN-010: Verfügbarkeit eines Raums für einen Zeitraum."""
    return buchungen_service.pruefe_verfuegbarkeit(raum_id, datum, start, ende)
