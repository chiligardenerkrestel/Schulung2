-- Initiale Belegungen (bestehende Buchungen) analog zu den Frontend-Mockdaten,
-- damit die Verfügbarkeitsprüfung (CLVN-010) sofort etwas zu zeigen hat.

INSERT OR IGNORE INTO buchungen (id, raum_id, datum, start, ende, titel) VALUES
    ('seed-0001', 'koeln-domblick',     '2026-07-14', '09:00', '10:30', 'Kundenworkshop'),
    ('seed-0002', 'koeln-domblick',     '2026-07-14', '13:00', '14:00', 'Team-Sync'),
    ('seed-0003', 'koeln-rheinauhafen', '2026-07-14', '08:00', '18:00', 'Ganztags-Workshop'),
    ('seed-0004', 'koeln-werkstatt',    '2026-07-16', '10:00', '12:00', 'Architektur-Review'),
    ('seed-0005', 'berlin-brandenburg', '2026-07-14', '10:00', '12:00', 'Sprint Planning');
