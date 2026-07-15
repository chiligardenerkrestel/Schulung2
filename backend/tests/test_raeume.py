"""Tests für die Räume-Endpunkte (Filter, Details, Verfügbarkeit)."""

from fastapi.testclient import TestClient


def test_alle_raeume(client: TestClient) -> None:
    response = client.get("/raeume")
    assert response.status_code == 200
    assert len(response.json()) == 21


def test_filter_nach_standort(client: TestClient) -> None:
    response = client.get("/raeume", params={"standortId": "koeln"})
    assert response.status_code == 200
    assert {r["id"] for r in response.json()} == {
        "koeln-domblick",
        "koeln-rheinauhafen",
        "koeln-fokusbox",
        "koeln-werkstatt",
    }


def test_filter_nach_kapazitaet(client: TestClient) -> None:
    response = client.get("/raeume", params={"standortId": "koeln", "minKapazitaet": 10})
    assert response.status_code == 200
    assert {r["id"] for r in response.json()} == {"koeln-domblick", "koeln-werkstatt"}


def test_filter_nach_ausstattung_alle_gefordert(client: TestClient) -> None:
    # Räume mit Beamer UND Whiteboard.
    response = client.get("/raeume", params={"ausstattung": ["Beamer", "Whiteboard"]})
    assert response.status_code == 200
    ids = {r["id"] for r in response.json()}
    assert "koeln-werkstatt" in ids  # hat beides
    assert "koeln-domblick" not in ids  # kein Beamer


def test_raumdetails_mit_belegungen(client: TestClient) -> None:
    response = client.get("/raeume/koeln-domblick")
    assert response.status_code == 200
    raum = response.json()
    assert raum["standortId"] == "koeln"  # camelCase-Alias fürs Frontend
    assert set(raum["ausstattung"]) == {"Bildschirm", "Videokonferenz", "Whiteboard"}
    titel = {b["titel"] for b in raum["belegungen"]}
    assert {"Kundenworkshop", "Team-Sync"} <= titel


def test_unbekannter_raum_404(client: TestClient) -> None:
    assert client.get("/raeume/gibtsnicht").status_code == 404


def test_verfuegbarkeit_belegt(client: TestClient) -> None:
    response = client.get(
        "/raeume/koeln-domblick/verfuegbarkeit",
        params={"datum": "2026-07-14", "start": "09:00", "ende": "10:00"},
    )
    assert response.status_code == 200
    ergebnis = response.json()
    assert ergebnis["verfuegbar"] is False
    assert any(k["titel"] == "Kundenworkshop" for k in ergebnis["konflikte"])


def test_verfuegbarkeit_frei(client: TestClient) -> None:
    response = client.get(
        "/raeume/koeln-domblick/verfuegbarkeit",
        params={"datum": "2026-07-14", "start": "15:00", "ende": "16:00"},
    )
    assert response.status_code == 200
    assert response.json() == {"verfuegbar": True, "konflikte": []}
