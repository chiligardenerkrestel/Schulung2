import { createContext, useContext, useState, type ReactNode } from "react"
import { useStandorte } from "@/lib/queries"
import type { Standort } from "@/lib/types"

// Standort der Persona (Alex Berger, primär Köln) als sinnvoller Default.
const DEFAULT_STANDORT_ID = "koeln"

interface StandortContextValue {
  /** ID des aktiven Standorts — immer gesetzt, auch während die Liste lädt. */
  aktiveId: string
  /** Aktives Standort-Objekt (undefined, solange die Liste noch lädt). */
  aktiverStandort: Standort | undefined
  /** Alle auswählbaren Standorte (aus dem Backend). */
  standorte: Standort[]
  istLaden: boolean
  /** Aktiven Standort wechseln (jederzeit möglich). */
  standortWaehlen: (id: string) => void
}

const StandortContext = createContext<StandortContextValue | null>(null)

export function StandortProvider({ children }: { children: ReactNode }) {
  const { data: standorte = [], isLoading } = useStandorte()
  const [aktiveId, setAktiveId] = useState(DEFAULT_STANDORT_ID)

  const aktiverStandort = standorte.find((s) => s.id === aktiveId) ?? standorte[0]

  return (
    <StandortContext.Provider
      value={{
        aktiveId,
        aktiverStandort,
        standorte,
        istLaden: isLoading,
        standortWaehlen: setAktiveId,
      }}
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
