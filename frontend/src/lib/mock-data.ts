// Zentrale Mock-Daten für den Calvin-Prototyp.
// Kein Backend — alle Daten werden hier gemockt.

export interface Standort {
  id: string
  name: string
  // Land zur besseren Orientierung im Multi-Standort-System
  land: "Deutschland" | "Schweiz"
}

// Die acht INNOQ-Bürostandorte (siehe Glossar: Standort)
export const STANDORTE: Standort[] = [
  { id: "monheim", name: "Monheim", land: "Deutschland" },
  { id: "berlin", name: "Berlin", land: "Deutschland" },
  { id: "hamburg", name: "Hamburg", land: "Deutschland" },
  { id: "koeln", name: "Köln", land: "Deutschland" },
  { id: "muenchen", name: "München", land: "Deutschland" },
  { id: "zuerich", name: "Zürich", land: "Schweiz" },
  { id: "baar", name: "Baar", land: "Schweiz" },
  { id: "offenbach", name: "Offenbach", land: "Deutschland" },
]

// Standort der Persona (Alex Berger, primär Köln) als sinnvoller Default.
export const DEFAULT_STANDORT_ID = "koeln"

// --- Konferenzräume -------------------------------------------------------

import { zuMinuten } from "@/lib/zeit"

export type Verfuegbarkeitsstatus = "verfuegbar" | "belegt"

/** Eine bestehende Buchung eines Raums (Grundlage der Verfügbarkeitsprüfung). */
export interface Belegung {
  /** ISO-Datum "YYYY-MM-DD". */
  datum: string
  start: string
  ende: string
  titel: string
}

// Ausstattungsmerkmale (siehe Glossar: Ausstattung)
export type Ausstattung =
  | "Bildschirm"
  | "Whiteboard"
  | "Videokonferenz"
  | "Beamer"
  | "Telefonkonferenz"

export interface Raum {
  id: string
  standortId: string
  name: string
  /** Maximale Personenzahl. */
  kapazitaet: number
  ausstattung: Ausstattung[]
  /** Lage innerhalb des Standorts (z.B. Etage). */
  etage: string
  raumnummer: string
  /** Aktueller Verfügbarkeitsstatus für die Übersicht (Tages-Snapshot). */
  status: Verfuegbarkeitsstatus
  /** Bestehende Buchungen des Raums (für die zeitraumgenaue Prüfung, CLVN-010). */
  belegungen?: Belegung[]
}

// Konferenzräume je Standort. Realistische Namen, Kapazitäten und Ausstattung.
export const RAEUME: Raum[] = [
  // Köln
  { id: "koeln-domblick", standortId: "koeln", name: "Domblick", kapazitaet: 12, ausstattung: ["Bildschirm", "Videokonferenz", "Whiteboard"], etage: "4. OG", raumnummer: "4.01", status: "belegt", belegungen: [
    { datum: "2026-07-14", start: "09:00", ende: "10:30", titel: "Kundenworkshop" },
    { datum: "2026-07-14", start: "13:00", ende: "14:00", titel: "Team-Sync" },
  ] },
  { id: "koeln-rheinauhafen", standortId: "koeln", name: "Rheinauhafen", kapazitaet: 6, ausstattung: ["Bildschirm", "Whiteboard"], etage: "3. OG", raumnummer: "3.12", status: "belegt", belegungen: [
    { datum: "2026-07-14", start: "08:00", ende: "18:00", titel: "Ganztags-Workshop" },
  ] },
  { id: "koeln-fokusbox", standortId: "koeln", name: "Fokusbox", kapazitaet: 2, ausstattung: ["Telefonkonferenz"], etage: "3. OG", raumnummer: "3.03", status: "verfuegbar" },
  { id: "koeln-werkstatt", standortId: "koeln", name: "Werkstatt", kapazitaet: 20, ausstattung: ["Beamer", "Whiteboard", "Videokonferenz"], etage: "EG", raumnummer: "0.05", status: "verfuegbar", belegungen: [
    { datum: "2026-07-16", start: "10:00", ende: "12:00", titel: "Architektur-Review" },
  ] },

  // Berlin
  { id: "berlin-spree", standortId: "berlin", name: "Spree", kapazitaet: 10, ausstattung: ["Bildschirm", "Videokonferenz"], etage: "2. OG", raumnummer: "2.08", status: "verfuegbar" },
  { id: "berlin-brandenburg", standortId: "berlin", name: "Brandenburg", kapazitaet: 16, ausstattung: ["Beamer", "Whiteboard", "Videokonferenz"], etage: "2. OG", raumnummer: "2.01", status: "belegt", belegungen: [
    { datum: "2026-07-14", start: "10:00", ende: "12:00", titel: "Sprint Planning" },
  ] },
  { id: "berlin-kiez", standortId: "berlin", name: "Kiez", kapazitaet: 4, ausstattung: ["Bildschirm"], etage: "1. OG", raumnummer: "1.14", status: "verfuegbar" },

  // Hamburg
  { id: "hamburg-elbe", standortId: "hamburg", name: "Elbe", kapazitaet: 8, ausstattung: ["Bildschirm", "Whiteboard", "Videokonferenz"], etage: "5. OG", raumnummer: "5.02", status: "verfuegbar" },
  { id: "hamburg-speicherstadt", standortId: "hamburg", name: "Speicherstadt", kapazitaet: 14, ausstattung: ["Beamer", "Videokonferenz"], etage: "5. OG", raumnummer: "5.09", status: "verfuegbar" },
  { id: "hamburg-alsterbox", standortId: "hamburg", name: "Alsterbox", kapazitaet: 2, ausstattung: ["Telefonkonferenz"], etage: "4. OG", raumnummer: "4.07", status: "belegt" },

  // München
  { id: "muenchen-isar", standortId: "muenchen", name: "Isar", kapazitaet: 10, ausstattung: ["Bildschirm", "Whiteboard", "Videokonferenz"], etage: "3. OG", raumnummer: "3.05", status: "verfuegbar" },
  { id: "muenchen-viktualien", standortId: "muenchen", name: "Viktualien", kapazitaet: 6, ausstattung: ["Bildschirm"], etage: "3. OG", raumnummer: "3.11", status: "belegt" },
  { id: "muenchen-alpenblick", standortId: "muenchen", name: "Alpenblick", kapazitaet: 18, ausstattung: ["Beamer", "Whiteboard", "Videokonferenz"], etage: "6. OG", raumnummer: "6.01", status: "verfuegbar" },

  // Monheim
  { id: "monheim-gaenseliesel", standortId: "monheim", name: "Gänseliesel", kapazitaet: 8, ausstattung: ["Bildschirm", "Whiteboard"], etage: "2. OG", raumnummer: "2.03", status: "verfuegbar" },
  { id: "monheim-rheinbogen", standortId: "monheim", name: "Rheinbogen", kapazitaet: 12, ausstattung: ["Videokonferenz", "Beamer"], etage: "2. OG", raumnummer: "2.10", status: "verfuegbar" },

  // Zürich
  { id: "zuerich-limmat", standortId: "zuerich", name: "Limmat", kapazitaet: 10, ausstattung: ["Bildschirm", "Videokonferenz", "Whiteboard"], etage: "4. OG", raumnummer: "4.04", status: "belegt" },
  { id: "zuerich-uetliberg", standortId: "zuerich", name: "Uetliberg", kapazitaet: 6, ausstattung: ["Bildschirm"], etage: "4. OG", raumnummer: "4.08", status: "verfuegbar" },

  // Baar
  { id: "baar-hoellgrotten", standortId: "baar", name: "Höllgrotten", kapazitaet: 8, ausstattung: ["Bildschirm", "Whiteboard", "Videokonferenz"], etage: "1. OG", raumnummer: "1.06", status: "verfuegbar" },
  { id: "baar-lorzen", standortId: "baar", name: "Lorzen", kapazitaet: 4, ausstattung: ["Bildschirm"], etage: "1. OG", raumnummer: "1.02", status: "verfuegbar" },

  // Offenbach
  { id: "offenbach-main", standortId: "offenbach", name: "Main", kapazitaet: 12, ausstattung: ["Bildschirm", "Videokonferenz", "Whiteboard"], etage: "3. OG", raumnummer: "3.07", status: "verfuegbar" },
  { id: "offenbach-hafeninsel", standortId: "offenbach", name: "Hafeninsel", kapazitaet: 20, ausstattung: ["Beamer", "Whiteboard", "Videokonferenz"], etage: "EG", raumnummer: "0.02", status: "belegt" },
]

/** Alle Konferenzräume eines Standorts. */
export function getRaeumeByStandort(standortId: string): Raum[] {
  return RAEUME.filter((raum) => raum.standortId === standortId)
}

export interface Verfuegbarkeitsergebnis {
  verfuegbar: boolean
  /** Bei Belegung: die kollidierende(n) bestehende(n) Buchung(en). */
  konflikte: Belegung[]
}

/**
 * CLVN-010 — Prüft, ob ein Raum an einem Datum in einem Zeitraum frei ist.
 * Berücksichtigt bestehende Buchungen; zwei Zeiträume kollidieren, wenn sie
 * sich am selben Tag überschneiden.
 */
export function pruefeVerfuegbarkeit(
  raum: Raum,
  datumIso: string,
  start: string,
  ende: string,
  /** Zusätzliche Belegungen, z.B. bereits abgesendete Buchungen (CLVN-019). */
  zusatzBelegungen: Belegung[] = [],
): Verfuegbarkeitsergebnis {
  const startMin = zuMinuten(start)
  const endeMin = zuMinuten(ende)

  const konflikte = [...(raum.belegungen ?? []), ...zusatzBelegungen].filter(
    (belegung) =>
      belegung.datum === datumIso &&
      startMin < zuMinuten(belegung.ende) &&
      zuMinuten(belegung.start) < endeMin,
  )

  return { verfuegbar: konflikte.length === 0, konflikte }
}
