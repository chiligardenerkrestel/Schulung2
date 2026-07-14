import { createContext, useContext, useState, type ReactNode } from "react"
import type { Belegung } from "@/lib/mock-data"

/** Eine vom Mitarbeiter abgesendete Raumbuchung (CLVN-019). */
export interface Buchung {
  id: string
  raumId: string
  standortId: string
  /** ISO-Datum "YYYY-MM-DD". */
  datum: string
  start: string
  ende: string
  titel: string
  notiz?: string
}

interface BuchungenContextValue {
  buchungen: Buchung[]
  /** Legt eine neue Buchung an und gibt sie inkl. generierter ID zurück. */
  buchungHinzufuegen: (buchung: Omit<Buchung, "id">) => Buchung
  getBuchung: (id: string) => Buchung | undefined
  /** Bestehende Buchungen eines Raums als Belegungen (für die Konfliktprüfung). */
  getBelegungenByRaum: (raumId: string) => Belegung[]
}

const BuchungenContext = createContext<BuchungenContextValue | null>(null)

export function BuchungenProvider({ children }: { children: ReactNode }) {
  const [buchungen, setBuchungen] = useState<Buchung[]>([])

  const buchungHinzufuegen = (buchung: Omit<Buchung, "id">): Buchung => {
    const neu: Buchung = { ...buchung, id: crypto.randomUUID() }
    setBuchungen((bisher) => [...bisher, neu])
    return neu
  }

  const getBuchung = (id: string) => buchungen.find((b) => b.id === id)

  const getBelegungenByRaum = (raumId: string): Belegung[] =>
    buchungen
      .filter((b) => b.raumId === raumId)
      .map((b) => ({
        datum: b.datum,
        start: b.start,
        ende: b.ende,
        titel: b.titel,
      }))

  return (
    <BuchungenContext.Provider
      value={{ buchungen, buchungHinzufuegen, getBuchung, getBelegungenByRaum }}
    >
      {children}
    </BuchungenContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useBuchungen() {
  const ctx = useContext(BuchungenContext)
  if (!ctx) {
    throw new Error("useBuchungen muss innerhalb von BuchungenProvider genutzt werden")
  }
  return ctx
}
