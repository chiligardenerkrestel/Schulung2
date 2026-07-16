"""Pydantic-Schemas für Buchungen (Request und Response)."""

from __future__ import annotations

import re

from pydantic import BaseModel, ConfigDict, Field, field_validator

# Wiederverwendbare Muster (auch für Query-Validierung in raeume/router.py).
DATUM_MUSTER = r"^\d{4}-\d{2}-\d{2}$"
ZEIT_MUSTER = r"^([01]\d|2[0-3]):[0-5]\d$"

_DATUM = re.compile(DATUM_MUSTER)
_ZEIT = re.compile(ZEIT_MUSTER)


def _pruefe_datum(wert: str) -> str:
    if not _DATUM.match(wert):
        raise ValueError("datum muss im Format YYYY-MM-DD vorliegen")
    return wert


def _pruefe_zeit(wert: str) -> str:
    if not _ZEIT.match(wert):
        raise ValueError("Zeit muss im Format HH:MM vorliegen")
    return wert


class BuchungErstellen(BaseModel):
    """Eingabe zum Anlegen einer Buchung (CLVN-019)."""

    model_config = ConfigDict(populate_by_name=True)

    raum_id: str = Field(alias="raumId", min_length=1)
    datum: str
    start: str
    ende: str
    titel: str = Field(min_length=1)
    notiz: str | None = None

    _v_datum = field_validator("datum")(_pruefe_datum)
    _v_start = field_validator("start")(_pruefe_zeit)
    _v_ende = field_validator("ende")(_pruefe_zeit)


class BuchungAendern(BaseModel):
    """Teil-Aktualisierung einer Buchung (CLVN-027). Nur gesetzte Felder ändern sich."""

    model_config = ConfigDict(populate_by_name=True)

    raum_id: str | None = Field(default=None, alias="raumId", min_length=1)
    datum: str | None = None
    start: str | None = None
    ende: str | None = None
    titel: str | None = Field(default=None, min_length=1)
    notiz: str | None = None

    @field_validator("datum")
    @classmethod
    def _v_datum(cls, wert: str | None) -> str | None:
        return _pruefe_datum(wert) if wert is not None else None

    @field_validator("start", "ende")
    @classmethod
    def _v_zeit(cls, wert: str | None) -> str | None:
        return _pruefe_zeit(wert) if wert is not None else None


class Buchung(BaseModel):
    """Eine bestätigte Raumbuchung."""

    model_config = ConfigDict(populate_by_name=True)

    id: str
    raum_id: str = Field(alias="raumId")
    standort_id: str = Field(alias="standortId")
    datum: str
    start: str
    ende: str
    titel: str
    notiz: str | None = None
