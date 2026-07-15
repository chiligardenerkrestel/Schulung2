-- Stammdaten: acht INNOQ-Standorte und ihre Konferenzräume.
-- INSERT OR IGNORE → idempotent. Neue Standorte/Räume sind reine Daten (QS-4).

INSERT OR IGNORE INTO standorte (id, name, land) VALUES
    ('monheim',   'Monheim',   'Deutschland'),
    ('berlin',    'Berlin',    'Deutschland'),
    ('hamburg',   'Hamburg',   'Deutschland'),
    ('koeln',     'Köln',      'Deutschland'),
    ('muenchen',  'München',   'Deutschland'),
    ('zuerich',   'Zürich',    'Schweiz'),
    ('baar',      'Baar',      'Schweiz'),
    ('offenbach', 'Offenbach', 'Deutschland');

INSERT OR IGNORE INTO raeume (id, standort_id, name, kapazitaet, etage, raumnummer) VALUES
    ('koeln-domblick',        'koeln',     'Domblick',       12, '4. OG', '4.01'),
    ('koeln-rheinauhafen',    'koeln',     'Rheinauhafen',    6, '3. OG', '3.12'),
    ('koeln-fokusbox',        'koeln',     'Fokusbox',        2, '3. OG', '3.03'),
    ('koeln-werkstatt',       'koeln',     'Werkstatt',      20, 'EG',    '0.05'),
    ('berlin-spree',          'berlin',    'Spree',          10, '2. OG', '2.08'),
    ('berlin-brandenburg',    'berlin',    'Brandenburg',    16, '2. OG', '2.01'),
    ('berlin-kiez',           'berlin',    'Kiez',            4, '1. OG', '1.14'),
    ('hamburg-elbe',          'hamburg',   'Elbe',            8, '5. OG', '5.02'),
    ('hamburg-speicherstadt', 'hamburg',   'Speicherstadt',  14, '5. OG', '5.09'),
    ('hamburg-alsterbox',     'hamburg',   'Alsterbox',       2, '4. OG', '4.07'),
    ('muenchen-isar',         'muenchen',  'Isar',           10, '3. OG', '3.05'),
    ('muenchen-viktualien',   'muenchen',  'Viktualien',      6, '3. OG', '3.11'),
    ('muenchen-alpenblick',   'muenchen',  'Alpenblick',     18, '6. OG', '6.01'),
    ('monheim-gaenseliesel',  'monheim',   'Gänseliesel',     8, '2. OG', '2.03'),
    ('monheim-rheinbogen',    'monheim',   'Rheinbogen',     12, '2. OG', '2.10'),
    ('zuerich-limmat',        'zuerich',   'Limmat',         10, '4. OG', '4.04'),
    ('zuerich-uetliberg',     'zuerich',   'Uetliberg',       6, '4. OG', '4.08'),
    ('baar-hoellgrotten',     'baar',      'Höllgrotten',     8, '1. OG', '1.06'),
    ('baar-lorzen',           'baar',      'Lorzen',          4, '1. OG', '1.02'),
    ('offenbach-main',        'offenbach', 'Main',           12, '3. OG', '3.07'),
    ('offenbach-hafeninsel',  'offenbach', 'Hafeninsel',     20, 'EG',    '0.02');

INSERT OR IGNORE INTO raum_ausstattung (raum_id, merkmal) VALUES
    ('koeln-domblick', 'Bildschirm'), ('koeln-domblick', 'Videokonferenz'), ('koeln-domblick', 'Whiteboard'),
    ('koeln-rheinauhafen', 'Bildschirm'), ('koeln-rheinauhafen', 'Whiteboard'),
    ('koeln-fokusbox', 'Telefonkonferenz'),
    ('koeln-werkstatt', 'Beamer'), ('koeln-werkstatt', 'Whiteboard'), ('koeln-werkstatt', 'Videokonferenz'),
    ('berlin-spree', 'Bildschirm'), ('berlin-spree', 'Videokonferenz'),
    ('berlin-brandenburg', 'Beamer'), ('berlin-brandenburg', 'Whiteboard'), ('berlin-brandenburg', 'Videokonferenz'),
    ('berlin-kiez', 'Bildschirm'),
    ('hamburg-elbe', 'Bildschirm'), ('hamburg-elbe', 'Whiteboard'), ('hamburg-elbe', 'Videokonferenz'),
    ('hamburg-speicherstadt', 'Beamer'), ('hamburg-speicherstadt', 'Videokonferenz'),
    ('hamburg-alsterbox', 'Telefonkonferenz'),
    ('muenchen-isar', 'Bildschirm'), ('muenchen-isar', 'Whiteboard'), ('muenchen-isar', 'Videokonferenz'),
    ('muenchen-viktualien', 'Bildschirm'),
    ('muenchen-alpenblick', 'Beamer'), ('muenchen-alpenblick', 'Whiteboard'), ('muenchen-alpenblick', 'Videokonferenz'),
    ('monheim-gaenseliesel', 'Bildschirm'), ('monheim-gaenseliesel', 'Whiteboard'),
    ('monheim-rheinbogen', 'Videokonferenz'), ('monheim-rheinbogen', 'Beamer'),
    ('zuerich-limmat', 'Bildschirm'), ('zuerich-limmat', 'Videokonferenz'), ('zuerich-limmat', 'Whiteboard'),
    ('zuerich-uetliberg', 'Bildschirm'),
    ('baar-hoellgrotten', 'Bildschirm'), ('baar-hoellgrotten', 'Whiteboard'), ('baar-hoellgrotten', 'Videokonferenz'),
    ('baar-lorzen', 'Bildschirm'),
    ('offenbach-main', 'Bildschirm'), ('offenbach-main', 'Videokonferenz'), ('offenbach-main', 'Whiteboard'),
    ('offenbach-hafeninsel', 'Beamer'), ('offenbach-hafeninsel', 'Whiteboard'), ('offenbach-hafeninsel', 'Videokonferenz');
