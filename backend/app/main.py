"""FastAPI-Einstiegspunkt für den Booking Service.

Vorerst nur ein HelloWorld-Service, um das Setup (venv, FastAPI, Uvicorn)
end-to-end zu testen. Die fachlichen Feature-Module (buchungen, raeume,
standorte) folgen in späteren Aufgaben — siehe .claude/rules/backend/tech-stack.md.
"""

from fastapi import FastAPI
from fastapi.responses import RedirectResponse

from app.schemas import GrussAntwort

app = FastAPI(
    title="Booking Service",
    version="0.1.0",
    description="Booking Service für Calvin (Prototyp).",
)


@app.get("/", include_in_schema=False)
def root() -> RedirectResponse:
    """Leitet die Wurzel-URL auf die interaktive API-Doku (/docs) um."""
    return RedirectResponse(url="/docs")


@app.get("/hello", response_model=GrussAntwort, tags=["Test"])
def hello() -> GrussAntwort:
    """Einfacher HelloWorld-Endpunkt zum Prüfen, dass der Service läuft."""
    return GrussAntwort(nachricht="Hallo Welt")
