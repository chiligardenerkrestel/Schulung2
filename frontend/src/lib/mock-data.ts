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
