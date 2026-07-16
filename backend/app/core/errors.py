"""Fachliche Fehler des Booking Service.

Services werfen diese Ausnahmen; die HTTP-Übersetzung (404/409) passiert
zentral über Exception-Handler in app.main.
"""

from __future__ import annotations

from app.buchungen.schemas import RaumKonflikt
from app.raeume.schemas import Belegung


class RessourceNichtGefunden(Exception):
    """Eine angeforderte Ressource (Standort, Raum, Buchung) existiert nicht."""

    def __init__(self, ressource: str, ressource_id: str) -> None:
        super().__init__(f"{ressource} '{ressource_id}' nicht gefunden")
        self.ressource = ressource
        self.ressource_id = ressource_id


class BuchungsKonflikt(Exception):
    """QS-2: Der Raum ist im gewählten Zeitraum bereits belegt (Doppelbuchung)."""

    def __init__(self, konflikte: list[Belegung]) -> None:
        super().__init__("Der Raum ist im gewählten Zeitraum bereits belegt")
        self.konflikte = konflikte


class SammelbuchungsKonflikt(Exception):
    """QS-2: Mindestens ein Raum der Sammelbuchung ist im gewählten Zeitraum belegt.

    Alles-oder-nichts: Bei einem Konflikt wird keine der Buchungen angelegt.
    """

    def __init__(self, konflikte: list[RaumKonflikt]) -> None:
        super().__init__("Mindestens ein Raum ist im gewählten Zeitraum bereits belegt")
        self.konflikte = konflikte


class UngueltigeAnfrage(Exception):
    """Die Anfrage ist fachlich ungültig (z.B. Ende liegt nicht nach Start)."""
