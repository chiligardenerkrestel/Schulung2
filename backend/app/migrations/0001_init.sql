-- Schema des Booking Service (QS-4: nummerierte Migration, idempotent).

CREATE TABLE IF NOT EXISTS standorte (
    id   TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    land TEXT NOT NULL CHECK (land IN ('Deutschland', 'Schweiz'))
);

CREATE TABLE IF NOT EXISTS raeume (
    id          TEXT PRIMARY KEY,
    standort_id TEXT NOT NULL REFERENCES standorte(id),
    name        TEXT NOT NULL,
    kapazitaet  INTEGER NOT NULL CHECK (kapazitaet > 0),
    etage       TEXT NOT NULL,
    raumnummer  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_raeume_standort ON raeume(standort_id);

CREATE TABLE IF NOT EXISTS raum_ausstattung (
    raum_id TEXT NOT NULL REFERENCES raeume(id) ON DELETE CASCADE,
    merkmal TEXT NOT NULL CHECK (
        merkmal IN ('Bildschirm', 'Whiteboard', 'Videokonferenz', 'Beamer', 'Telefonkonferenz')
    ),
    PRIMARY KEY (raum_id, merkmal)
);

CREATE TABLE IF NOT EXISTS buchungen (
    id      TEXT PRIMARY KEY,
    raum_id TEXT NOT NULL REFERENCES raeume(id),
    datum   TEXT NOT NULL,          -- ISO "YYYY-MM-DD"
    start   TEXT NOT NULL,          -- "HH:MM"
    ende    TEXT NOT NULL,          -- "HH:MM"
    titel   TEXT NOT NULL,
    notiz   TEXT,
    CHECK (start < ende),
    -- QS-2: verhindert identische Zeitfenster; Überlappungen prüft der Service.
    UNIQUE (raum_id, datum, start, ende)
);
CREATE INDEX IF NOT EXISTS idx_buchungen_raum_datum ON buchungen(raum_id, datum);
