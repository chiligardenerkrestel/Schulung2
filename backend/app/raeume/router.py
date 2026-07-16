"""HTTP-Endpunkte für Konferenzräume."""

from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Query

from app.buchungen.schemas import DATUM_MUSTER, ZEIT_MUSTER
from app.raeume import service
from app.raeume.schemas import Ausstattung, Raum, Verfuegbarkeitsergebnis

router = APIRouter(prefix="/raeume", tags=["Räume"])


@router.get("", response_model=list[Raum])
def liste_raeume(
    standort_id: str | None = Query(default=None, alias="standortId"),
    min_kapazitaet: int | None = Query(default=None, alias="minKapazitaet", ge=1),
    ausstattung: Annotated[list[Ausstattung] | None, Query()] = None,
) -> list[Raum]:
    return service.liste(standort_id, min_kapazitaet, ausstattung or [])


@router.get("/{raum_id}", response_model=Raum)
def hole_raum(raum_id: str) -> Raum:
    return service.finde(raum_id)


@router.get("/{raum_id}/verfuegbarkeit", response_model=Verfuegbarkeitsergebnis)
def pruefe_verfuegbarkeit(
    raum_id: str,
    datum: Annotated[str, Query(pattern=DATUM_MUSTER)],
    start: Annotated[str, Query(pattern=ZEIT_MUSTER)],
    ende: Annotated[str, Query(pattern=ZEIT_MUSTER)],
) -> Verfuegbarkeitsergebnis:
    return service.verfuegbarkeit(raum_id, datum, start, ende)
