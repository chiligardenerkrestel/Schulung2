"""FastAPI-Einstiegspunkt für den Booking Service (Calvin).

Registriert die Feature-Router (standorte, raeume, buchungen), wendet beim Start
die SQL-Migrationen an und übersetzt fachliche Fehler zentral in HTTP-Antworten.
"""

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse, RedirectResponse

from app.buchungen.router import router as buchungen_router
from app.core.errors import (
    BuchungsKonflikt,
    RessourceNichtGefunden,
    SammelbuchungsKonflikt,
    UngueltigeAnfrage,
)
from app.db import run_migrations
from app.raeume.router import router as raeume_router
from app.standorte.router import router as standorte_router


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    run_migrations()
    yield


app = FastAPI(
    title="Booking Service",
    version="1.0.0",
    description="Calvin Booking Service — Konferenzräume an allen INNOQ-Standorten buchen.",
    lifespan=lifespan,
)


@app.exception_handler(RessourceNichtGefunden)
async def _nicht_gefunden(_request: Request, exc: RessourceNichtGefunden) -> JSONResponse:
    return JSONResponse(status_code=404, content={"detail": str(exc)})


@app.exception_handler(BuchungsKonflikt)
async def _konflikt(_request: Request, exc: BuchungsKonflikt) -> JSONResponse:
    return JSONResponse(
        status_code=409,
        content={
            "detail": str(exc),
            "konflikte": [k.model_dump() for k in exc.konflikte],
        },
    )


@app.exception_handler(SammelbuchungsKonflikt)
async def _sammel_konflikt(_request: Request, exc: SammelbuchungsKonflikt) -> JSONResponse:
    return JSONResponse(
        status_code=409,
        content={
            "detail": str(exc),
            "raumKonflikte": [
                {
                    "raumId": k.raum_id,
                    "raumName": k.raum_name,
                    "konflikte": [b.model_dump() for b in k.konflikte],
                }
                for k in exc.konflikte
            ],
        },
    )


@app.exception_handler(UngueltigeAnfrage)
async def _ungueltig(_request: Request, exc: UngueltigeAnfrage) -> JSONResponse:
    return JSONResponse(status_code=400, content={"detail": str(exc)})


@app.get("/", include_in_schema=False)
def root() -> RedirectResponse:
    """Leitet die Wurzel-URL auf die interaktive API-Doku (/docs) um."""
    return RedirectResponse(url="/docs")


app.include_router(standorte_router)
app.include_router(raeume_router)
app.include_router(buchungen_router)
