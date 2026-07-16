-- Sammelbuchung (CLVN-028): mehrere Räume an unterschiedlichen Standorten in einem
-- Vorgang buchen. gruppe_id verknüpft die gemeinsam angelegten Buchungen; NULL für
-- einzeln angelegte Buchungen (rückwärtskompatibel).

ALTER TABLE buchungen ADD COLUMN gruppe_id TEXT;
CREATE INDEX IF NOT EXISTS idx_buchungen_gruppe ON buchungen(gruppe_id);
