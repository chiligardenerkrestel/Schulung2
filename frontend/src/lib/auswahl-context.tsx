import { createContext, useContext, useMemo, useState, type ReactNode } from "react"
import type { Raum } from "@/lib/types"

// Auswahl für die Sammelbuchung (CLVN-028): über Standorte hinweg gemerkte Räume.
// Bewusst nur im Speicher — der Prototyp braucht keine Persistenz.

interface AuswahlContextValue {
  /** Ausgewählte Räume in Auswahlreihenfolge. */
  auswahl: Raum[]
  anzahl: number
  istAusgewaehlt: (raumId: string) => boolean
  /** Raum hinzufügen oder (falls bereits enthalten) wieder entfernen. */
  umschalten: (raum: Raum) => void
  entfernen: (raumId: string) => void
  leeren: () => void
}

const AuswahlContext = createContext<AuswahlContextValue | null>(null)

export function AuswahlProvider({ children }: { children: ReactNode }) {
  const [auswahl, setAuswahl] = useState<Raum[]>([])

  const wert = useMemo<AuswahlContextValue>(
    () => ({
      auswahl,
      anzahl: auswahl.length,
      istAusgewaehlt: (raumId) => auswahl.some((r) => r.id === raumId),
      umschalten: (raum) =>
        setAuswahl((prev) =>
          prev.some((r) => r.id === raum.id)
            ? prev.filter((r) => r.id !== raum.id)
            : [...prev, raum],
        ),
      entfernen: (raumId) => setAuswahl((prev) => prev.filter((r) => r.id !== raumId)),
      leeren: () => setAuswahl([]),
    }),
    [auswahl],
  )

  return <AuswahlContext.Provider value={wert}>{children}</AuswahlContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuswahl() {
  const ctx = useContext(AuswahlContext)
  if (!ctx) {
    throw new Error("useAuswahl muss innerhalb von AuswahlProvider genutzt werden")
  }
  return ctx
}
