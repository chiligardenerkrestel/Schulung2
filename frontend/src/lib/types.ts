// Zentrale Domänentypen — deckungsgleich zur Booking-Service-API (siehe backend/).

export interface Standort {
  id: string
  name: string
  land: "Deutschland" | "Schweiz"
}

export type Ausstattung =
  | "Bildschirm"
  | "Whiteboard"
  | "Videokonferenz"
  | "Beamer"
  | "Telefonkonferenz"

export type Verfuegbarkeitsstatus = "verfuegbar" | "belegt"

/** Ein belegtes Zeitfenster eines Raums (Grundlage der Verfügbarkeitsprüfung). */
export interface Belegung {
  /** ISO-Datum "YYYY-MM-DD". */
  datum: string
  start: string
  ende: string
  titel: string
}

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
  /** Tages-Snapshot der Verfügbarkeit. */
  status: Verfuegbarkeitsstatus
  belegungen: Belegung[]
}

export interface Verfuegbarkeitsergebnis {
  verfuegbar: boolean
  /** Bei Belegung: die kollidierende(n) bestehende(n) Buchung(en). */
  konflikte: Belegung[]
}

/** Eine bestätigte Raumbuchung (CLVN-019). */
export interface Buchung {
  id: string
  raumId: string
  standortId: string
  datum: string
  start: string
  ende: string
  titel: string
  notiz?: string
}

/** Eingabe zum Anlegen einer Buchung. */
export interface BuchungErstellen {
  raumId: string
  datum: string
  start: string
  ende: string
  titel: string
  notiz?: string
}
