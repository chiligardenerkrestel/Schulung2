"""Pydantic-Schemas für Konferenzräume und Verfügbarkeit."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

Ausstattung = Literal["Bildschirm", "Whiteboard", "Videokonferenz", "Beamer", "Telefonkonferenz"]
Verfuegbarkeitsstatus = Literal["verfuegbar", "belegt"]


class Belegung(BaseModel):
    """Ein belegtes Zeitfenster eines Raums (Grundlage der Verfügbarkeitsprüfung)."""

    datum: str
    start: str
    ende: str
    titel: str


class Raum(BaseModel):
    """Konferenzraum mit Ausstattung, Tages-Status und Belegungen."""

    model_config = ConfigDict(populate_by_name=True)

    id: str
    standort_id: str = Field(alias="standortId")
    name: str
    kapazitaet: int
    ausstattung: list[Ausstattung]
    etage: str
    raumnummer: str
    status: Verfuegbarkeitsstatus
    belegungen: list[Belegung]


class Verfuegbarkeitsergebnis(BaseModel):
    """Ergebnis der Verfügbarkeitsprüfung (CLVN-010)."""

    verfuegbar: bool
    konflikte: list[Belegung]
