# Projektstruktur

```text
agentic-se/
├── docs/                       # Dokumentation
│   ├── arc42/                  # Architekturdokumentation
│   │   ├── adrs/               # Architecture Decision Records (ADR)
│   │   └── arc42.md            # Die Arc42 Dokumentation
│   ├── produkt/                # Produktdokumentation
│   │   ├── backlog/            # User Stories und Epics (CLVN-XXX)
│   │   │   └── backlog.md      # Übersicht über die Priorisierung des aktuellen Backlogs
│   │   ├── personas/
│   │   ├── user-journeys/
│   │   ├── user-story-maps/
│   └── CLAUDE.md
├── frontend/                   # React SPA (Prototyp) — siehe .claude/rules/frontend/
├── backend/                    # Booking Service (Python/FastAPI/SQLite) — siehe .claude/rules/backend/
└── scripts/                    # Hilfsskripte
```
