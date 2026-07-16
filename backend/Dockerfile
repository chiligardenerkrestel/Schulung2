# Booking Service (Calvin) — Laufzeit-Image
# Stack laut ADR-002 / .claude/rules/backend/tech-stack.md (Python 3.11+, FastAPI, Uvicorn).
FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    # SQLite-Datei außerhalb des Codes, damit sie per Volume persistiert werden kann.
    CALVIN_DB_PATH=/data/calvin.db

WORKDIR /app

# Abhängigkeiten zuerst installieren (stabiler Layer-Cache).
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# Anwendungscode kopieren.
COPY app ./app

# Datenverzeichnis anlegen und unprivilegierten Nutzer einrichten.
RUN useradd --create-home --uid 1000 appuser \
    && mkdir -p /data \
    && chown -R appuser:appuser /data /app
USER appuser

VOLUME ["/data"]
EXPOSE 8000

# run_migrations() läuft beim App-Start (lifespan) idempotent gegen CALVIN_DB_PATH.
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
