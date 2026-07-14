---
name: epic
description: Erzeugt aus einem Backbone Item einer User Story Map ein Epic-Dokument. Nutze diesen Skill, wenn ein Epic zu einer großen Aktivität (Backbone) einer Story Map ausgearbeitet werden soll.
argument-hint: <pfad/zur/user-story-map.md> "<Backbone Item>"
allowed-tools: Read, Write, Grep, Glob
---

# Epic aus Backbone Item ableiten

Du erstellst ein Epic-Dokument aus einem einzelnen Backbone Item einer User Story Map.

## Eingaben

- **`$0`** – Pfad zur Datei mit der User Story Map.
- **`$1`** – Das Backbone Item, das in der Map enthalten sein **muss**.

> Enthält das Backbone Item Leerzeichen und wurde nicht in Anführungszeichen übergeben, setze es aus allen Argumenten ab dem zweiten (`$1`, `$2`, …) wieder zusammen.

## Begriffe

- In einer **User Story Map** sind die Überschriften der Ebene `##` das **Backbone** – die großen Aktivitäten/Schritte der User Journey.
- Die Aufzählungspunkte unter einem Backbone Item sind die einzelnen **User Tasks / User Stories**, optional mit `[MVP]`- oder `[Future]`-Markierung.
- Ein **Epic** ist die ausgearbeitete Beschreibung genau eines solchen Backbone Items inklusive der darunterliegenden Stories.

## Vorgehen

1. **Map lesen:** Lies die Datei unter `$0`. Existiert sie nicht, brich ab und weise auf den fehlenden Pfad hin.
2. **Backbone Item prüfen (Pflicht):** Prüfe, ob `$1` als `##`-Überschrift (Backbone Item) in der Map vorkommt. Vergleiche dabei tolerant gegenüber Groß-/Kleinschreibung und umschließenden Leerzeichen.
   - **Nicht gefunden:** Brich ab. Gib eine klare Meldung aus und liste alle tatsächlich vorhandenen Backbone Items der Map auf, damit der Nutzer korrigieren kann. Erzeuge in diesem Fall **kein** Epic.
   - **Gefunden:** Fahre fort.
3. **Stories extrahieren:** Sammle alle Aufzählungspunkte unterhalb des gefundenen Backbone Items (bis zur nächsten `##`-Überschrift) und erfasse ihre `[MVP]`/`[Future]`-Markierung. Diese Tasks werden im Epic nur als User-Story-Sätze aufgelistet – erzeuge **keine** eigenen User-Story-Tickets oder -Dateien.
4. **Kontext berücksichtigen:** Ziehe bei Bedarf `docs/produkt/produktvision.md` und die passende Persona/User Journey heran, um Ziel und Nutzen des Epics fundiert zu formulieren.
5. **Ubiquitous Language:** Verwende ausschließlich die Begriffe aus `docs/produkt/glossar.md`. Führst du einen neuen Begriff ein, weise darauf hin, dass er ins Glossar gehört.
6. **Ticketnummer vergeben:** Ermittle die nächste freie fortlaufende Nummer:
   - Sieh im Verzeichnis `docs/produkt/backlog/` alle vorhandenen Dateien durch, die dem Muster `CLVN-<NUMBER>-EPIC-*` entsprechen.
   - Nimm die höchste vorhandene `<NUMBER>` und erhöhe sie um 1. Gibt es noch keine, beginne bei `1`.
   - Formatiere die Nummer dreistellig mit führenden Nullen (z. B. `001`, `042`).
   - **Keine doppelten Ticketnummern:** Vergib niemals eine bereits belegte Nummer. Existiert eine Datei mit der vorgesehenen Nummer bereits, wähle die nächste freie.
7. **Epic schreiben:** Lege das Epic als neue Markdown-Datei unter `docs/produkt/backlog/CLVN-<NUMBER>-EPIC-<NAME>.md` an. Dabei ist `<NAME>` der kebab-case-Slug des Backbone Items (z. B. `CLVN-003-EPIC-raeume-finden.md`). Nutze die untenstehende Vorlage. Überschreibe eine bestehende Datei nicht ungefragt.
8. **Zusammenfassen:** Nenne am Ende die vergebene Ticketnummer, den Pfad der erzeugten Datei und die Anzahl der einbezogenen Stories (getrennt nach MVP/Später).

## Vorlage für das Epic-Dokument

```markdown
# CLVN-<NUMBER>-EPIC-<NAME>: <Backbone Item>

## Kontext
- **Ticket:** CLVN-<NUMBER>-EPIC-<NAME>
- **Quelle:** <Pfad zur User Story Map>
- **Backbone Item:** <Backbone Item>

## Ziel
<Ein bis zwei Sätze: Welches übergeordnete Ziel verfolgt dieses Epic? Bezug zur Produktvision.>

## Nutzen
<Welchen Nutzen stiftet das Epic für INNOQ-Mitarbeiter und welche Geschäftsziele unterstützt es?>

## Enthaltene User Stories
<Liste hier ausschließlich die User-Story-Sätze auf. Es werden KEINE eigenen User-Story-Tickets erzeugt – nur die Sätze im Epic.>
<Formuliere jede Story unter dem Backbone Item als Nutzerformulierung, z. B.:>
- Als INNOQ-Mitarbeiter möchte ich <Task>, um <Nutzen>. `[MVP]`
- ...

## Umfang
### MVP
- <mit [MVP] markierte Stories>

### Später
- <mit [Future] markierte Stories>

## Abgrenzung
<Was gehört bewusst nicht zu diesem Epic?>

## Offene Fragen
<Unklarheiten, die vor der Umsetzung geklärt werden müssen.>
```
