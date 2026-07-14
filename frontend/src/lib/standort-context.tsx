import { createContext, useContext, useState, type ReactNode } from "react"
import {
  STANDORTE,
  DEFAULT_STANDORT_ID,
  type Standort,
} from "@/lib/mock-data"

interface StandortContextValue {
  /** Der aktuell aktive Standort für die weitere Navigation. */
  aktiverStandort: Standort
  /** Alle auswählbaren Standorte. */
  standorte: Standort[]
  /** Aktiven Standort wechseln (jederzeit möglich). */
  standortWaehlen: (id: string) => void
}

const StandortContext = createContext<StandortContextValue | null>(null)

const finde = (id: string): Standort =>
  STANDORTE.find((s) => s.id === id) ?? STANDORTE[0]

export function StandortProvider({ children }: { children: ReactNode }) {
  const [aktiverStandort, setAktiverStandort] = useState<Standort>(() =>
    finde(DEFAULT_STANDORT_ID),
  )

  const standortWaehlen = (id: string) => setAktiverStandort(finde(id))

  return (
    <StandortContext.Provider
      value={{ aktiverStandort, standorte: STANDORTE, standortWaehlen }}
    >
      {children}
    </StandortContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStandort() {
  const ctx = useContext(StandortContext)
  if (!ctx) {
    throw new Error("useStandort muss innerhalb von StandortProvider genutzt werden")
  }
  return ctx
}
