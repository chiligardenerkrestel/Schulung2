"""HTTP-Endpunkte für Standorte."""

from __future__ import annotations

from fastapi import APIRouter

from app.standorte import service
from app.standorte.schemas import Standort

router = APIRouter(prefix="/standorte", tags=["Standorte"])


@router.get("", response_model=list[Standort])
def liste_standorte() -> list[Standort]:
    return service.liste()


@router.get("/{standort_id}", response_model=Standort)
def hole_standort(standort_id: str) -> Standort:
    return service.finde(standort_id)
