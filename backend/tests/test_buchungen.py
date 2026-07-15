"""Tests für die Buchungen-Endpunkte inkl. Doppelbuchungsschutz (QS-2)."""

from fastapi.testclient import TestClient


def _neue_buchung(**overrides: object) -> dict[str, object]:
    daten: dict[str, object] = {
        "raumId": "koeln-fokusbox",
        "datum": "2026-07-20",
        "start": "09:00",
        "ende": "10:00",
        "titel": "Fokuszeit",
    }
    daten.update(overrides)
    return daten


def test_buchung_anlegen(client: TestClient) -> None:
    response = client.post("/buchungen", json=_neue_buchung(notiz="Bitte ruhig"))
    assert response.status_code == 201
    buchung = response.json()
    assert buchung["id"]
    assert buchung["raumId"] == "koeln-fokusbox"
    assert buchung["standortId"] == "koeln"  # aus dem Raum abgeleitet
    assert buchung["notiz"] == "Bitte ruhig"


def test_doppelbuchung_wird_abgelehnt(client: TestClient) -> None:
    erste = client.post("/buchungen", json=_neue_buchung())
    assert erste.status_code == 201
    # Überlappender Zeitraum am selben Tag/Raum → 409.
    zweite = client.post("/buchungen", json=_neue_buchung(start="09:30", ende="10:30"))
    assert zweite.status_code == 409
    assert zweite.json()["konflikte"]


def test_buchung_gegen_bestehende_belegung(client: TestClient) -> None:
    # koeln-domblick ist am 2026-07-14 09:00-10:30 belegt (Seed).
    response = client.post(
        "/buchungen",
        json=_neue_buchung(
            raumId="koeln-domblick", datum="2026-07-14", start="10:00", ende="11:00"
        ),
    )
    assert response.status_code == 409


def test_ungueltiger_zeitraum_400(client: TestClient) -> None:
    response = client.post("/buchungen", json=_neue_buchung(start="10:00", ende="09:00"))
    assert response.status_code == 400


def test_unbekannter_raum_404(client: TestClient) -> None:
    response = client.post("/buchungen", json=_neue_buchung(raumId="gibtsnicht"))
    assert response.status_code == 404


def test_ungueltiges_zeitformat_422(client: TestClient) -> None:
    response = client.post("/buchungen", json=_neue_buchung(start="9 Uhr"))
    assert response.status_code == 422


def test_liste_und_detail(client: TestClient) -> None:
    erstellt = client.post("/buchungen", json=_neue_buchung()).json()
    liste = client.get("/buchungen").json()
    assert any(b["id"] == erstellt["id"] for b in liste)
    detail = client.get(f"/buchungen/{erstellt['id']}")
    assert detail.status_code == 200
    assert detail.json()["titel"] == "Fokuszeit"


def test_stornieren(client: TestClient) -> None:
    erstellt = client.post("/buchungen", json=_neue_buchung()).json()
    assert client.delete(f"/buchungen/{erstellt['id']}").status_code == 204
    assert client.get(f"/buchungen/{erstellt['id']}").status_code == 404
    # Erneutes Stornieren → 404.
    assert client.delete(f"/buchungen/{erstellt['id']}").status_code == 404


def test_aendern(client: TestClient) -> None:
    erstellt = client.post("/buchungen", json=_neue_buchung()).json()
    response = client.patch(f"/buchungen/{erstellt['id']}", json={"titel": "Neuer Titel"})
    assert response.status_code == 200
    assert response.json()["titel"] == "Neuer Titel"


def test_aendern_in_konflikt(client: TestClient) -> None:
    a = client.post("/buchungen", json=_neue_buchung(start="09:00", ende="10:00")).json()
    client.post("/buchungen", json=_neue_buchung(start="11:00", ende="12:00"))
    # a auf den belegten 11:00-Slot verschieben → Konflikt.
    response = client.patch(f"/buchungen/{a['id']}", json={"start": "11:00", "ende": "12:00"})
    assert response.status_code == 409
