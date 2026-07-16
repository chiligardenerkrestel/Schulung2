// Dünner HTTP-Client gegen den Booking Service (über den Vite-Proxy unter /api).

import type {
  Ausstattung,
  Belegung,
  Buchung,
  BuchungErstellen,
  Raum,
  RaumKonflikt,
  Sammelbuchung,
  SammelbuchungErstellen,
  Standort,
  Verfuegbarkeitsergebnis,
} from "@/lib/types"

const BASE = "/api"

/** Fehler einer API-Antwort mit HTTP-Status und (bei 409) den Konflikten. */
export class ApiError extends Error {
  status: number
  konflikte?: Belegung[]
  /** Pro-Raum-Konflikte einer fehlgeschlagenen Sammelbuchung (CLVN-028). */
  raumKonflikte?: RaumKonflikt[]

  constructor(
    status: number,
    detail: string,
    konflikte?: Belegung[],
    raumKonflikte?: RaumKonflikt[],
  ) {
    super(detail)
    this.name = "ApiError"
    this.status = status
    this.konflikte = konflikte
    this.raumKonflikte = raumKonflikte
  }
}

async function request<T>(pfad: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE}${pfad}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  })

  if (!response.ok) {
    let detail = response.statusText
    let konflikte: Belegung[] | undefined
    let raumKonflikte: RaumKonflikt[] | undefined
    const body: unknown = await response.json().catch(() => null)
    if (body && typeof body === "object") {
      const b = body as { detail?: unknown; konflikte?: unknown; raumKonflikte?: unknown }
      if (typeof b.detail === "string") detail = b.detail
      if (Array.isArray(b.konflikte)) konflikte = b.konflikte as Belegung[]
      if (Array.isArray(b.raumKonflikte)) raumKonflikte = b.raumKonflikte as RaumKonflikt[]
    }
    throw new ApiError(response.status, detail, konflikte, raumKonflikte)
  }

  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

export interface RaumFilter {
  standortId?: string
  minKapazitaet?: number
  ausstattung?: Ausstattung[]
}

function raeumeQuery(filter: RaumFilter): string {
  const params = new URLSearchParams()
  if (filter.standortId) params.set("standortId", filter.standortId)
  if (filter.minKapazitaet != null) params.set("minKapazitaet", String(filter.minKapazitaet))
  filter.ausstattung?.forEach((a) => params.append("ausstattung", a))
  const s = params.toString()
  return s ? `?${s}` : ""
}

export const api = {
  standorte: () => request<Standort[]>("/standorte"),
  raeume: (filter: RaumFilter = {}) => request<Raum[]>(`/raeume${raeumeQuery(filter)}`),
  raum: (id: string) => request<Raum>(`/raeume/${encodeURIComponent(id)}`),
  verfuegbarkeit: (id: string, datum: string, start: string, ende: string) => {
    const params = new URLSearchParams({ datum, start, ende })
    return request<Verfuegbarkeitsergebnis>(
      `/raeume/${encodeURIComponent(id)}/verfuegbarkeit?${params.toString()}`,
    )
  },
  buchungen: () => request<Buchung[]>("/buchungen"),
  buchung: (id: string) => request<Buchung>(`/buchungen/${encodeURIComponent(id)}`),
  buchungErstellen: (daten: BuchungErstellen) =>
    request<Buchung>("/buchungen", { method: "POST", body: JSON.stringify(daten) }),
  sammelbuchungErstellen: (daten: SammelbuchungErstellen) =>
    request<Sammelbuchung>("/buchungen/sammel", { method: "POST", body: JSON.stringify(daten) }),
  sammelbuchung: (gruppeId: string) =>
    request<Sammelbuchung>(`/buchungen/gruppe/${encodeURIComponent(gruppeId)}`),
}
