"""Tests für den HelloWorld-Endpunkt."""

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_hello_gibt_gruss_zurueck() -> None:
    response = client.get("/hello")

    assert response.status_code == 200
    assert response.json() == {"nachricht": "Hallo Welt"}
