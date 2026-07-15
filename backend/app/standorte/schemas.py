"""Pydantic-Schemas für Standorte."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel

Land = Literal["Deutschland", "Schweiz"]


class Standort(BaseModel):
    """Einer der acht INNOQ-Bürostandorte (siehe Glossar: Standort)."""

    id: str
    name: str
    land: Land
