---
paths:
  - frontend/**/*
---
# Frontend-Prototyp Scope

## Backend-Anbindung

Das Frontend ist an den **Booking Service** (`backend/`) angebunden — die früheren
Mock-Daten sind entfallen.

- Datenzugriff über **TanStack Query**; Hooks zentral in `frontend/src/lib/queries.ts`
- HTTP-Client in `frontend/src/lib/api.ts` (spricht `/api`), Domänentypen in `frontend/src/lib/types.ts`
- Im Dev-Betrieb leitet ein **Vite-Proxy** `/api` → `http://localhost:8000` (siehe `vite.config.ts`);
  der Booking Service muss also laufen (`backend/.venv/bin/uvicorn app.main:app --port 8000`)
- Keine absoluten Backend-URLs im Code — immer relativ über `/api`

## SPA mit Routing

- `react-router-dom` für clientseitiges Routing nutzen
- URLs sollen sich beim Navigieren aktualisieren
- Routen in `frontend/src/App.tsx` definieren
