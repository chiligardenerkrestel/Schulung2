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
  const [gewaehlteId, setGewaehlteId] = useState(DEFAULT_STANDORT_ID)

  // Existiert die gewählte ID (noch) nicht, fällt die Anzeige auf den ersten
  // Standort zurück. `aktiveId` folgt dem tatsächlich angezeigten Standort,
  // damit gefilterte ID und Anzeige nie auseinanderlaufen (rein abgeleitet,
  // kein Effekt nötig).
  const aktiverStandort = standorte.find((s) => s.id === gewaehlteId) ?? standorte[0]
  const aktiveId = aktiverStandort?.id ?? gewaehlteId

  return (
    <StandortContext.Provider
      value={{
        aktiveId,
        aktiverStandort,
        standorte,
        istLaden: isLoading,
        standortWaehlen: setGewaehlteId,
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
