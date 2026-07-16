"""HTTP-Endpunkte für Buchungen."""

from __future__ import annotations

from fastapi import APIRouter, Query, Response, status

from app.buchungen import service
from app.buchungen.schemas import (
    Buchung,
    BuchungAendern,
    BuchungErstellen,
    Sammelbuchung,
    SammelbuchungErstellen,
)

router = APIRouter(prefix="/buchungen", tags=["Buchungen"])


@router.get("", response_model=list[Buchung])
def liste_buchungen(
    standort_id: str | None = Query(default=None, alias="standortId"),
    datum: str | None = Query(default=None),
) -> list[Buchung]:
    return service.liste(standort_id, datum)


@router.post("", response_model=Buchung, status_code=status.HTTP_201_CREATED)
def erstelle_buchung(daten: BuchungErstellen) -> Buchung:
    return service.erstelle(daten)


@router.post("/sammel", response_model=Sammelbuchung, status_code=status.HTTP_201_CREATED)
def erstelle_sammelbuchung(daten: SammelbuchungErstellen) -> Sammelbuchung:
    """CLVN-028: Mehrere Räume (auch standortübergreifend) in einem Vorgang buchen."""
    return service.erstelle_sammel(daten)


@router.get("/gruppe/{gruppe_id}", response_model=Sammelbuchung)
def hole_sammelbuchung(gruppe_id: str) -> Sammelbuchung:
    return service.finde_gruppe(gruppe_id)


@router.get("/{buchung_id}", response_model=Buchung)
def hole_buchung(buchung_id: str) -> Buchung:
    return service.finde(buchung_id)


@router.patch("/{buchung_id}", response_model=Buchung)
def aendere_buchung(buchung_id: str, daten: BuchungAendern) -> Buchung:
    return service.aendere(buchung_id, daten)


@router.delete("/{buchung_id}", status_code=status.HTTP_204_NO_CONTENT)
def storniere_buchung(buchung_id: str) -> Response:
    service.storniere(buchung_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
