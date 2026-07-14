// Hilfsfunktionen für die Zeitraumauswahl (CLVN-009).

// Büroöffnungszeiten und Auswahlintervall.
export const OEFFNUNG_START = "08:00"
export const OEFFNUNG_ENDE = "20:00"
export const INTERVALL_MINUTEN = 30

/** "09:30" -> 570 (Minuten seit Mitternacht). */
export function zuMinuten(zeit: string): number {
  const [stunden, minuten] = zeit.split(":").map(Number)
  return stunden * 60 + minuten
}

/** Erzeugt Zeitslots von OEFFNUNG_START bis OEFFNUNG_ENDE im festen Intervall. */
export function erzeugeZeitslots(): string[] {
  const slots: string[] = []
  for (
    let m = zuMinuten(OEFFNUNG_START);
    m <= zuMinuten(OEFFNUNG_ENDE);
    m += INTERVALL_MINUTEN
  ) {
    const stunden = String(Math.floor(m / 60)).padStart(2, "0")
    const minuten = String(m % 60).padStart(2, "0")
    slots.push(`${stunden}:${minuten}`)
  }
  return slots
}

/** Formatiert die Buchungsdauer in Minuten als deutschen Text, z.B. "1 Stunde 30 Minuten". */
export function formatiereDauer(startzeit: string, endzeit: string): string {
  const dauer = zuMinuten(endzeit) - zuMinuten(startzeit)
  const stunden = Math.floor(dauer / 60)
  const minuten = dauer % 60

  const teile: string[] = []
  if (stunden > 0) teile.push(`${stunden} ${stunden === 1 ? "Stunde" : "Stunden"}`)
  if (minuten > 0) teile.push(`${minuten} Minuten`)
  return teile.join(" ")
}
