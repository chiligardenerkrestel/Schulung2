# ADR-002: Technologie-Stack für den Booking Service

**Status**: Akzeptiert

## Kontext

[ADR-001](ADR-001-frontend-prototyp-und-booking-service.md) legt fest, dass der Frontend-Prototyp erhalten bleibt und um einen **Booking Service** als Backend ergänzt wird. Die Kommunikation erfolgt über eine **REST API (JSON über HTTPS)**; die API-Spezifikation wird als OpenAPI-Dokument im Backend gepflegt.

Offen ist die Technologie des Booking Service. Für die Auswahl gelten folgende Anforderungen:

- **REST-API** bereitstellen (in der Bausteinsicht Ebene 1 bereits gesetzt).
- **Kompatibilität mit einer dateibasierten Datenbank** (z.B. SQLite, H2) — passend zur Prototyping-Phase ohne dedizierten DB-Server.
- **Schnelle Entwicklung** möglich, um zügig gegen das bestehende Frontend zu integrieren.
- Der Service wird in einer späteren Aufgabe **selbst implementiert** — es soll daher eine Technologie gewählt werden, in der das Team **produktiv und sicher** ist.

Relevante Qualitätsziele aus der [arc42-Dokumentation](../arc42.md):

- **QS-2 (Zuverlässigkeit)** — Doppelbuchungen serverseitig in 99,9 % der Fälle verhindern, auch bei gleichzeitigen Anfragen.
- **QS-1 (Performance)** — Suchergebnisse < 500 ms bei bis zu 150 gleichzeitigen Nutzern.

## Betrachtete Optionen

### Option 1: Spring Boot (Java/Kotlin) + H2

| Vorteile | Nachteile |
|----------|-----------|
| Transaktionen und Locking erstklassig (`@Transactional`, JPA/JDBC) → starke Basis für QS-2 | Mehr Boilerplate, schwergewichtiger für einen Prototyp |
| H2 als eingebettete Datei-DB out-of-the-box, JPA/Flyway | Höhere JVM-Startzeit und Speicherbedarf |
| Sehr reifes Ökosystem, JVM-nah zur INNOQ-Kultur | Eigener Stack, getrennt vom TypeScript-Frontend |
| OpenAPI automatisch via springdoc | |

### Option 2: Node.js + TypeScript (NestJS/Express) + SQLite

| Vorteile | Nachteile |
|----------|-----------|
| Gleiche Sprache wie das Frontend (React/TS) → geteiltes Wissen | Transaktions-/Locking-Disziplin muss selbst sorgfältig umgesetzt werden |
| Sehr schnelles Setup, riesiges npm-Ökosystem | Asynchrones Modell birgt Fehlerquellen bei Nebenläufigkeit (Risiko für QS-2) |
| SQLite via `better-sqlite3` oder Prisma | Weniger „batteries included" als Spring Boot |
| OpenAPI über NestJS/Prisma möglich | |

### Option 3: Python + FastAPI + SQLite *(gewählt)*

| Vorteile | Nachteile |
|----------|-----------|
| Kleinstes Boilerplate, sehr schnelle Iteration → erfüllt „schnelle Entwicklung" direkt | Concurrency-Modell (GIL, async) muss für QS-1/QS-2 bewusst behandelt werden |
| SQLite in der Python-Standardbibliothek; Transaktionen über SQLAlchemy | Separater Stack gegenüber dem TypeScript-Frontend |
| **OpenAPI/Swagger wird automatisch generiert** → deckt die in arc42 geforderte API-Spezifikation ab | SQLite-Schreibzugriffe sind serialisiert (für Prototyp-Last unkritisch) |
| Pydantic-Validierung eingebaut → robuste Request-/Response-Modelle | |
| Technologie, in der das Team sicher ist → geringes Umsetzungsrisiko | |

### Option 4: Rust (axum/actix-web) + SQLite

| Vorteile | Nachteile |
|----------|-----------|
| Exzellente Performance und niedriger Ressourcenverbrauch → sehr stark für QS-1 | Steile Lernkurve; nur produktiv bei entsprechender Vorerfahrung |
| Speichersicherheit und starke Compile-Zeit-Garantien reduzieren ganze Fehlerklassen → förderlich für QS-2 | **Langsamere Entwicklungsgeschwindigkeit** (Borrow-Checker, mehr Ceremony) — Konflikt mit „schnelle Entwicklung" |
| SQLite via `sqlx`/`rusqlite`/`diesel`; Transaktionen sauber typisiert | Lange Compile-Zeiten im Iterationszyklus |
| OpenAPI über `utoipa` erzeugbar | Async-Ökosystem (Tokio) mit zusätzlicher Komplexität; separater Stack zum TS-Frontend |

### Option 5: Go (net/http, chi/gin/echo) + SQLite

| Vorteile | Nachteile |
|----------|-----------|
| Sehr gute Performance und geringer Ressourcenverbrauch → stark für QS-1 | Ausführlichere, repetitive Fehlerbehandlung |
| Einfache Sprache, schnelle Kompilierung, flache Lernkurve | Weniger „batteries included" als FastAPI; OpenAPI nur mit Zusatz-Tooling (`swaggo`) |
| Nebenläufigkeit über Goroutines nativ und robust → förderlich für QS-1/QS-2 | SQLite-Treiber entweder mit cgo (`mattn/go-sqlite3`) oder pure Go (`modernc.org/sqlite`) abzuwägen |
| Ein statisches Binary → einfaches Deployment; SQLite via etabliertem Treiber | Separater Stack zum TypeScript-Frontend |

### Option 6: Shell (Bash) + SQLite *(verworfen)*

Auf Nachfrage geprüft und **verworfen**. Technisch grenzwertig möglich, als Booking Service jedoch ungeeignet.

| Vorteile | Nachteile |
|----------|-----------|
| SQLite-Zugriff über die `sqlite3`-CLI direkt aus Bash möglich | **Kein tragfähiges Nebenläufigkeitsmodell** → QS-2 (Doppelbuchungen) nicht seriös absicherbar, nur manuelles `flock` |
| Trivialer Einstieg für ein Ein-Datei-Read-only-Tool | HTTP-Server nur als Hack (`nc`/`socat`/`busybox httpd` + CGI); kein echtes Routing |
| | Pro Request Prozess-Fork + CLI-Aufrufe → QS-1 (< 500 ms bei 150 Nutzern) unrealistisch |
| | JSON nur über `jq`; keine Typsicherheit, keine automatische OpenAPI-Doku |
| | Schlecht testbar und wartbar; „schnelle Entwicklung" kippt bei Routing/Validierung/Fehlerbehandlung ins Gegenteil |

## Entscheidung

Der Booking Service wird mit **Python und FastAPI** implementiert und nutzt **SQLite** als dateibasierte Datenbank.

## Begründung

- **Team-Kompetenz**: Ausschlaggebendes Kriterium der Aufgabenstellung ist, eine vertraute Technologie zu wählen. Der Service wird selbst implementiert; FastAPI ist der Stack mit dem geringsten Umsetzungsrisiko.
- **Schnelle Entwicklung**: FastAPI minimiert Boilerplate; Pydantic liefert Validierung, und die **OpenAPI-Spezifikation wird automatisch generiert** — genau das in der arc42 geforderte API-Dokument entsteht ohne Zusatzaufwand.
- **Dateibasierte DB**: SQLite ist Teil der Python-Standardbibliothek und benötigt keinen separaten Server — ideal für die Prototyping-Phase.
- **REST-API**: FastAPI ist auf REST/JSON ausgelegt und passt unmittelbar zur Schnittstelle SPA → Booking Service aus der Bausteinsicht.
- **Warum nicht Rust**: Rust wurde als leistungsstarke Alternative geprüft (hervorragende Performance für QS-1, Speichersicherheit und Compile-Zeit-Garantien als Rückenwind für QS-2). Für diesen Prototyp überwiegen jedoch die Nachteile: die steile Lernkurve und die langsamere Entwicklungsgeschwindigkeit widersprechen den Anforderungen „schnelle Entwicklung" und „vertraute Technologie". Bei entsprechender Team-Erfahrung bliebe Rust — insbesondere für einen späteren performancekritischen produktiven Betrieb — eine ernstzunehmende Option.
- **Warum nicht Go**: Go ist ein sehr guter Kandidat (starke Performance und Nebenläufigkeit, flache Lernkurve, einfaches Deployment als statisches Binary) und wäre die naheliegendste Alternative für einen späteren performanceorientierten Produktivbetrieb. Für die aktuelle Prototyping-Phase gibt jedoch die vorhandene Team-Kompetenz den Ausschlag: FastAPI bietet mit automatischer OpenAPI-Generierung und Pydantic-Validierung out-of-the-box einen kleinen Vorsprung beim Entwicklungstempo, während bei Go OpenAPI erst über Zusatz-Tooling entsteht.
- **Warum nicht Shell**: Auf Nachfrage geprüft. Ein Shell-basierter Service ist zwar technisch bastelbar (SQLite-CLI, HTTP über `nc`/CGI), erfüllt aber die harten Qualitätsziele nicht: Ohne tragfähiges Nebenläufigkeitsmodell ist QS-2 (99,9 % Doppelbuchungsprävention) nicht seriös umsetzbar, und der Prozess-Fork-pro-Request-Ansatz verfehlt QS-1. Zudem fehlen Typsicherheit, automatische OpenAPI-Doku und Testbarkeit. Daher explizit verworfen.

## Konsequenzen

**Positiv**

- Schnelle Integration gegen das bestehende Frontend; interaktive API-Doku (Swagger UI) steht sofort zur Verfügung.
- Kein Infrastruktur-Overhead durch die Datei-DB.

**Negativ / zu beachten**

- **QS-2 (Doppelbuchungen)**: Muss aktiv über Transaktionen und geeignete Sperren bzw. eine `UNIQUE`-Constraint auf (Raum, Zeitraum) abgesichert werden. SQLite serialisiert Schreibzugriffe, was Doppelbuchungen zusätzlich erschwert, ersetzt aber keine bewusste Konfliktprüfung.
- **QS-1 (Performance) / Skalierung**: SQLite und das Python-Concurrency-Modell sind für die Prototyp-Last (≤ 150 Nutzer) ausreichend. Für den späteren produktiven Betrieb ist ein Wechsel auf eine Server-DB (z.B. PostgreSQL) über eine Abstraktion wie SQLAlchemy vorzuhalten.
- Front- und Backend nutzen unterschiedliche Sprachen; die REST-API bleibt die klare, sprachneutrale Vertragsgrenze.

## Verweise

- [ADR-001: Frontend-Prototyp mit separatem Booking Service](ADR-001-frontend-prototyp-und-booking-service.md)
- [Architekturdokumentation Calvin (arc42)](../arc42.md)
