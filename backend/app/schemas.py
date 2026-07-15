"""Pydantic-Schemas für die HTTP-Schnittstelle des Booking Service."""

from pydantic import BaseModel


class GrussAntwort(BaseModel):
    """Antwort des HelloWorld-Endpunkts."""

    nachricht: str
