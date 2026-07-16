"""Fachlogik für Buchungen inkl. Transaktionsgrenzen und Doppelbuchungsschutz (QS-2)."""

from __future__ import annotations

import sqlite3
from uuid import uuid4

from app.buchungen import repository
from app.buchungen.schemas import (
    Buchung,
    BuchungAendern,
    BuchungErstellen,
    RaumKonflikt,
    Sammelbuchung,
    SammelbuchungErstellen,
)
from app.core.errors import (
    BuchungsKonflikt,
    RessourceNichtGefunden,
    SammelbuchungsKonflikt,
    UngueltigeAnfrage,
)
from app.db import read_connection, transaction
from app.raeume import repository as raeume_repository
from app.raeume.schemas import Belegung, Verfuegbarkeitsergebnis


def _raum_oder_fehler(raum_id: str) -> sqlite3.Row:
    row = raeume_repository.waehle_raum(raum_id)
    if row is None:
        raise RessourceNichtGefunden("Raum", raum_id)
    return row


def _pruefe_zeitraum(start: str, ende: str) -> None:
    if start >= ende:
        raise UngueltigeAnfrage("ende muss nach start liegen")


def _zu_belegungen(rows: list[sqlite3.Row]) -> list[Belegung]:
    return [Belegung.model_validate(dict(row)) for row in rows]


def belegungen_fuer_raeume(raum_ids: list[str]) -> dict[str, list[Belegung]]:
    """Belegungen je Raum-ID (für die Raumdarstellung; siehe raeume.service)."""
    ergebnis: dict[str, list[Belegung]] = {raum_id: [] for raum_id in raum_ids}
    for row in repository.belegungen(raum_ids):
        ergebnis[str(row["raum_id"])].append(
            Belegung(
                datum=str(row["datum"]),
                start=str(row["start"]),
                ende=str(row["ende"]),
                titel=str(row["titel"]),
            )
        )
    return ergebnis


def pruefe_verfuegbarkeit(
    raum_id: str, datum: str, start: str, ende: str, ausser_id: str | None = None
) -> Verfuegbarkeitsergebnis:
    """CLVN-010: Prüft, ob der Raum am Datum im Zeitraum frei ist."""
    _raum_oder_fehler(raum_id)
    _pruefe_zeitraum(start, ende)
    with read_connection() as conn:
        konflikte = _zu_belegungen(
            repository.ueberlappungen(conn, raum_id, datum, start, ende, ausser_id)
        )
    return Verfuegbarkeitsergebnis(verfuegbar=not konflikte, konflikte=konflikte)


def liste(standort_id: str | None = None, datum: str | None = None) -> list[Buchung]:
    return [Buchung.model_validate(dict(row)) for row in repository.waehle_alle(standort_id, datum)]


def finde(buchung_id: str) -> Buchung:
    row = repository.waehle(buchung_id)
    if row is None:
        raise RessourceNichtGefunden("Buchung", buchung_id)
    return Buchung.model_validate(dict(row))


def erstelle(daten: BuchungErstellen) -> Buchung:
    """CLVN-019: Legt eine Buchung an; verhindert Doppelbuchungen (QS-2)."""
    _raum_oder_fehler(daten.raum_id)
    _pruefe_zeitraum(daten.start, daten.ende)
    buchung_id = uuid4().hex
    with transaction() as conn:
        konflikte = repository.ueberlappungen(
            conn, daten.raum_id, daten.datum, daten.start, daten.ende
        )
        if konflikte:
            raise BuchungsKonflikt(_zu_belegungen(konflikte))
        try:
            repository.fuege_ein(
                conn,
                buchung_id,
                daten.raum_id,
                daten.datum,
                daten.start,
                daten.ende,
                daten.titel,
                daten.notiz,
            )
        except sqlite3.IntegrityError as fehler:
            # UNIQUE-Constraint als Backstop gegen exakt gleiche Zeitfenster.
            raise BuchungsKonflikt([]) from fehler
    return finde(buchung_id)


def finde_gruppe(gruppe_id: str) -> Sammelbuchung:
    """Lädt eine Sammelbuchung anhand ihrer Gruppen-ID (CLVN-028)."""
    rows = repository.waehle_gruppe(gruppe_id)
    if not rows:
        raise RessourceNichtGefunden("Sammelbuchung", gruppe_id)
    buchungen = [Buchung.model_validate(dict(row)) for row in rows]
    return Sammelbuchung(gruppeId=gruppe_id, buchungen=buchungen)


def erstelle_sammel(daten: SammelbuchungErstellen) -> Sammelbuchung:
    """CLVN-028: Bucht mehrere Räume (auch standortübergreifend) atomar im selben Zeitraum.

    Alles-oder-nichts (QS-2): Ist auch nur ein Raum belegt, wird keine Buchung angelegt.
    """
    _pruefe_zeitraum(daten.start, daten.ende)
    # Räume vorab prüfen (404, falls einer fehlt) und Namen für Konfliktmeldungen merken.
    namen = {raum_id: str(_raum_oder_fehler(raum_id)["name"]) for raum_id in daten.raum_ids}
    gruppe_id = uuid4().hex
    with transaction() as conn:
        konflikte: list[RaumKonflikt] = []
        for raum_id in daten.raum_ids:
            ueberlappungen = repository.ueberlappungen(
                conn, raum_id, daten.datum, daten.start, daten.ende
            )
            if ueberlappungen:
                konflikte.append(
                    RaumKonflikt(
                        raumId=raum_id,
                        raumName=namen[raum_id],
                        konflikte=_zu_belegungen(ueberlappungen),
                    )
                )
        if konflikte:
            raise SammelbuchungsKonflikt(konflikte)
        try:
            for raum_id in daten.raum_ids:
                repository.fuege_ein(
                    conn,
                    uuid4().hex,
                    raum_id,
                    daten.datum,
                    daten.start,
                    daten.ende,
                    daten.titel,
                    daten.notiz,
                    gruppe_id,
                )
        except sqlite3.IntegrityError as fehler:
            # UNIQUE-Constraint als Backstop gegen exakt gleiche Zeitfenster.
            raise SammelbuchungsKonflikt([]) from fehler
    return finde_gruppe(gruppe_id)


def storniere(buchung_id: str) -> None:
    """CLVN-026: Storniert (löscht) eine Buchung."""
    with transaction() as conn:
        if repository.loesche(conn, buchung_id) == 0:
            raise RessourceNichtGefunden("Buchung", buchung_id)


def aendere(buchung_id: str, daten: BuchungAendern) -> Buchung:
    """CLVN-027: Ändert eine Buchung und prüft dabei erneut auf Konflikte (QS-2)."""
    bestehend = finde(buchung_id)

    raum_id = daten.raum_id if daten.raum_id is not None else bestehend.raum_id
    datum = daten.datum if daten.datum is not None else bestehend.datum
    start = daten.start if daten.start is not None else bestehend.start
    ende = daten.ende if daten.ende is not None else bestehend.ende
    titel = daten.titel if daten.titel is not None else bestehend.titel
    notiz = daten.notiz if daten.notiz is not None else bestehend.notiz

    _raum_oder_fehler(raum_id)
    _pruefe_zeitraum(start, ende)

    with transaction() as conn:
        konflikte = repository.ueberlappungen(
            conn, raum_id, datum, start, ende, ausser_id=buchung_id
        )
        if konflikte:
            raise BuchungsKonflikt(_zu_belegungen(konflikte))
        try:
            repository.aktualisiere(conn, buchung_id, raum_id, datum, start, ende, titel, notiz)
        except sqlite3.IntegrityError as fehler:
            raise BuchungsKonflikt([]) from fehler
    return finde(buchung_id)
