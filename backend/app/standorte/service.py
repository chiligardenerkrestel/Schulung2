"""Fachlogik für Standorte."""

from __future__ import annotations

from app.core.errors import RessourceNichtGefunden
from app.standorte import repository
from app.standorte.schemas import Standort


def liste() -> list[Standort]:
    return [Standort.model_validate(dict(row)) for row in repository.waehle_alle()]


def finde(standort_id: str) -> Standort:
    row = repository.waehle(standort_id)
    if row is None:
        raise RessourceNichtGefunden("Standort", standort_id)
    return Standort.model_validate(dict(row))
