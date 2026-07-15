"""Zentrale Konfiguration des Booking Service."""

from __future__ import annotations

import os
from pathlib import Path

# Standardpfad der SQLite-Datei: backend/data/calvin.db
_DEFAULT_DB = Path(__file__).resolve().parents[2] / "data" / "calvin.db"


def get_db_path() -> Path:
    """Pfad zur SQLite-Datenbank (per Umgebungsvariable CALVIN_DB_PATH überschreibbar)."""
    override = os.environ.get("CALVIN_DB_PATH")
    return Path(override) if override else _DEFAULT_DB
