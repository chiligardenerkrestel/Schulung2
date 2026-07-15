"""Tests für die Standorte-Endpunkte."""

from fastapi.testclient import TestClient


def test_alle_acht_standorte(client: TestClient) -> None:
    response = client.get("/standorte")
    assert response.status_code == 200
    standorte = response.json()
    assert len(standorte) == 8
    koeln = next(s for s in standorte if s["id"] == "koeln")
    assert koeln["name"] == "Köln"
    assert koeln["land"] == "Deutschland"


def test_einzelner_standort(client: TestClient) -> None:
    response = client.get("/standorte/zuerich")
    assert response.status_code == 200
    assert response.json() == {"id": "zuerich", "name": "Zürich", "land": "Schweiz"}


def test_unbekannter_standort_404(client: TestClient) -> None:
    response = client.get("/standorte/gibtsnicht")
    assert response.status_code == 404
