"""Tests für Sammelbuchungen (CLVN-028): mehrere Räume atomar buchen (QS-2)."""

from fastapi.testclient import TestClient


def _neue_sammelbuchung(**overrides: object) -> dict[str, object]:
    daten: dict[str, object] = {
        "raumIds": ["koeln-fokusbox", "berlin-kiez"],
        "datum": "2026-07-20",
        "start": "09:00",
        "ende": "10:00",
        "titel": "Verteiltes Team-Meeting",
    }
    daten.update(overrides)
    return daten


def test_sammelbuchung_ueber_standorte(client: TestClient) -> None:
    response = client.post("/buchungen/sammel", json=_neue_sammelbuchung(notiz="Hybrid"))
    assert response.status_code == 201
    ergebnis = response.json()
    assert ergebnis["gruppeId"]
    buchungen = ergebnis["buchungen"]
    assert len(buchungen) == 2
    # Beide Buchungen teilen dieselbe Gruppe und decken beide Standorte ab.
    assert {b["gruppeId"] for b in buchungen} == {ergebnis["gruppeId"]}
    assert {b["standortId"] for b in buchungen} == {"koeln", "berlin"}
    assert all(b["titel"] == "Verteiltes Team-Meeting" for b in buchungen)


def test_sammelbuchung_ist_atomar(client: TestClient) -> None:
    # berlin-kiez vorab belegen → Sammelbuchung muss komplett fehlschlagen.
    vorab = client.post(
        "/buchungen",
        json={
            "raumId": "berlin-kiez",
            "datum": "2026-07-20",
            "start": "09:30",
            "ende": "10:30",
            "titel": "Blocker",
        },
    )
    assert vorab.status_code == 201

    response = client.post("/buchungen/sammel", json=_neue_sammelbuchung())
    assert response.status_code == 409
    konflikte = response.json()["raumKonflikte"]
    assert [k["raumId"] for k in konflikte] == ["berlin-kiez"]
    assert konflikte[0]["raumName"] == "Kiez"
    assert konflikte[0]["konflikte"]

    # Alles-oder-nichts: der freie Raum darf NICHT gebucht worden sein.
    fokusbox = client.get(
        "/raeume/koeln-fokusbox/verfuegbarkeit",
        params={
            "datum": "2026-07-20",
            "start": "09:00",
            "ende": "10:00",
        },
    )
    assert fokusbox.json()["verfuegbar"] is True


def test_sammelbuchung_dedupliziert_raeume(client: TestClient) -> None:
    response = client.post(
        "/buchungen/sammel",
        json=_neue_sammelbuchung(raumIds=["koeln-fokusbox", "koeln-fokusbox"]),
    )
    assert response.status_code == 201
    assert len(response.json()["buchungen"]) == 1


def test_sammelbuchung_unbekannter_raum_404(client: TestClient) -> None:
    response = client.post(
        "/buchungen/sammel",
        json=_neue_sammelbuchung(raumIds=["koeln-fokusbox", "gibtsnicht"]),
    )
    assert response.status_code == 404


def test_sammelbuchung_leere_liste_422(client: TestClient) -> None:
    response = client.post("/buchungen/sammel", json=_neue_sammelbuchung(raumIds=[]))
    assert response.status_code == 422


def test_sammelbuchung_ungueltiger_zeitraum_400(client: TestClient) -> None:
    response = client.post(
        "/buchungen/sammel", json=_neue_sammelbuchung(start="10:00", ende="09:00")
    )
    assert response.status_code == 400


def test_sammelbuchung_per_gruppe_abrufbar(client: TestClient) -> None:
    gruppe_id = client.post("/buchungen/sammel", json=_neue_sammelbuchung()).json()["gruppeId"]
    response = client.get(f"/buchungen/gruppe/{gruppe_id}")
    assert response.status_code == 200
    assert len(response.json()["buchungen"]) == 2
    assert client.get("/buchungen/gruppe/gibtsnicht").status_code == 404
