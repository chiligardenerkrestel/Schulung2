---
paths:
  - "backend/**"
---

# Backend Tech-Stack (Booking Service)

> Diese Regel gilt **ausschließlich für die Arbeit im `backend/`-Verzeichnis** (dem Booking Service) — festgelegt über den `paths`-Ausdruck im Frontmatter.

Technologieentscheidung siehe [ADR-002](../../../docs/arc42/adrs/ADR-002-technologie-stack-fuer-booking-service.md).

## Stack

- **Python 3.11+**
- **FastAPI** — REST-API (JSON), automatische OpenAPI-Doku unter `/docs`
- **Uvicorn** — ASGI-Server
- **SQLite** über das Standardbibliotheksmodul `sqlite3` — **kein ORM**, rohes SQL
- **Pydantic** — Request-/Response-Validierung (über FastAPI)
- **Ruff** (Lint + Format), **mypy** (statische Typen), **pytest** (Tests)

Dependency-Management: **pip + venv**, gepinnt in `requirements.txt`.

## Projektstruktur

Feature-basiert — ein Verzeichnis pro Fachdomäne:

```text
backend/
├── requirements.txt
├── pyproject.toml            # Ruff-/mypy-/pytest-Konfiguration
├── app/
│   ├── main.py               # FastAPI-App, Router registrieren
│   ├── db.py                 # SQLite-Verbindung, Transaktions-Helfer, PRAGMAs
│   ├── migrations/           # nummerierte SQL-Skripte (0001_init.sql, ...)
│   ├── core/                 # gemeinsame Utilities, Konfiguration
│   ├── buchungen/            # router.py · service.py · repository.py · schemas.py
│   ├── raeume/               # router.py · service.py · repository.py · schemas.py
│   └── standorte/            # router.py · service.py · repository.py · schemas.py
└── tests/
```

Rollen je Feature-Modul:

- **`router.py`** — HTTP-Endpunkte, keine Geschäftslogik, kein SQL
- **`service.py`** — Buchungslogik, Validierung, **Transaktionsgrenzen**
- **`repository.py`** — **einziger Ort für SQL** (rohe `sqlite3`-Queries)
- **`schemas.py`** — Pydantic-Modelle für Request/Response

## Befehle

Arbeitsverzeichnis: `backend/`

| Aktion | Befehl |
| --- | --- |
| Virtuelle Umgebung anlegen | `python -m venv .venv` |
| Umgebung aktivieren | `source .venv/bin/activate` |
| Abhängigkeiten installieren | `pip install -r requirements.txt` |
| Abhängigkeiten einfrieren | `pip freeze > requirements.txt` |
| Dev-Server starten | `uvicorn app.main:app --reload` |
| Tests ausführen | `pytest` |
| Linten | `ruff check .` |
| Formatieren | `ruff format .` |
| Typen prüfen | `mypy app` |

## Konventionen

- **REST/JSON**: Pfade und Feldnamen in deutscher Ubiquitous Language (`/raeume`, `/buchungen`, `/standorte`) — siehe [ubiquitous-language](../docs/ubiquitous-language.md).
- **Pydantic-Schemas** für alle Ein-/Ausgaben; niemals rohe DB-Rows direkt zurückgeben.
- **SQL ausschließlich** in `repository.py` eines Feature-Moduls — nie in Routern oder Services.
- **Geschäftslogik und Transaktionen** liegen in `service.py`.
- **Typannotationen** überall; `mypy` muss fehlerfrei durchlaufen.
- **Tests** mit `pytest` und FastAPIs `TestClient`.

### Datenbank & Qualitätsziele

Da wir ohne ORM arbeiten, müssen die nicht-funktionalen Anforderungen bewusst im Code abgesichert werden:

- **QS-2 (Doppelbuchungen)**: `UNIQUE`-Constraint auf der Buchungs-Ressource (Raum + Datum + Zeitraum) **und** Schreibvorgänge in expliziten Transaktionen (`BEGIN IMMEDIATE`). Konflikte über den DB-Fehler abfangen und als verständliche HTTP-409-Antwort zurückgeben.
- **QS-1 (Performance/Nebenläufigkeit)**: SQLite im **WAL-Modus** (`PRAGMA journal_mode=WAL`) für nebenläufige Lesezugriffe; `PRAGMA foreign_keys=ON`.
- **QS-4 (Erweiterbarkeit)**: Schemaänderungen als **nummerierte SQL-Migrationen** in `app/migrations/` (z.B. `0001_init.sql`), die beim Start idempotent angewendet werden. Neue Standorte sind reine Daten — kein Codeeingriff nötig.

## Kein produktiver Ausbau (Prototyp-Scope)

Der Booking Service ist zunächst ein Prototyp gegen das bestehende Frontend. Keine Authentifizierung, kein produktives Deployment — der Fokus liegt auf funktionierender Buchungslogik über die REST-API.
