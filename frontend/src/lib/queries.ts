// TanStack-Query-Hooks für den Booking Service.

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { api, type RaumFilter } from "@/lib/api"

export function useStandorte() {
  // Standorte ändern sich praktisch nie → dauerhaft frisch.
  return useQuery({ queryKey: ["standorte"], queryFn: api.standorte, staleTime: Infinity })
}

export function useRaeume(filter: RaumFilter) {
  return useQuery({ queryKey: ["raeume", filter], queryFn: () => api.raeume(filter) })
}

export function useRaum(id: string | undefined) {
  return useQuery({
    queryKey: ["raum", id],
    queryFn: () => api.raum(id as string),
    enabled: id != null,
  })
}

/** Verfügbarkeitsprüfung — läuft nicht automatisch, sondern per refetch() beim Klick. */
export function useVerfuegbarkeit(
  id: string | undefined,
  datum: string,
  start: string,
  ende: string,
) {
  return useQuery({
    queryKey: ["verfuegbarkeit", id, datum, start, ende],
    queryFn: () => api.verfuegbarkeit(id as string, datum, start, ende),
    enabled: false,
  })
}

export function useBuchungen() {
  return useQuery({ queryKey: ["buchungen"], queryFn: api.buchungen })
}

export function useBuchung(id: string | undefined) {
  return useQuery({
    queryKey: ["buchung", id],
    queryFn: () => api.buchung(id as string),
    enabled: id != null,
  })
}

export function useBuchungErstellen() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: api.buchungErstellen,
    onSuccess: () => {
      // Buchungslisten, Raum-Status und Verfügbarkeit können sich geändert haben.
      void queryClient.invalidateQueries({ queryKey: ["buchungen"] })
      void queryClient.invalidateQueries({ queryKey: ["raeume"] })
      void queryClient.invalidateQueries({ queryKey: ["verfuegbarkeit"] })
    },
  })
}

/** CLVN-028: mehrere Räume (auch standortübergreifend) in einem Vorgang buchen. */
export function useSammelbuchungErstellen() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: api.sammelbuchungErstellen,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["buchungen"] })
      void queryClient.invalidateQueries({ queryKey: ["raeume"] })
      void queryClient.invalidateQueries({ queryKey: ["verfuegbarkeit"] })
    },
  })
}

export function useSammelbuchung(gruppeId: string | undefined) {
  return useQuery({
    queryKey: ["sammelbuchung", gruppeId],
    queryFn: () => api.sammelbuchung(gruppeId as string),
    enabled: gruppeId != null,
  })
}
