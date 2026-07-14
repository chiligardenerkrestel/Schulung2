import { Clock } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  erzeugeZeitslots,
  formatiereDauer,
  INTERVALL_MINUTEN,
  zuMinuten,
} from "@/lib/zeit"

const ZEITSLOTS = erzeugeZeitslots()

export interface Zeitraum {
  start: string
  ende: string
}

interface ZeitraumAuswahlProps {
  wert: Zeitraum
  onChange: (zeitraum: Zeitraum) => void
}

/**
 * CLVN-009 — Start- und Endzeit festlegen.
 * Auswahl in 30-Minuten-Schritten innerhalb der Öffnungszeiten; die Endzeit
 * liegt stets nach der Startzeit, die Buchungsdauer wird automatisch angezeigt.
 */
export function ZeitraumAuswahl({ wert, onChange }: ZeitraumAuswahlProps) {
  // Startzeit kann nicht der letzte Slot sein (danach muss noch eine Endzeit passen).
  const startSlots = ZEITSLOTS.slice(0, -1)
  // Endzeit nur nach der Startzeit.
  const endeSlots = ZEITSLOTS.filter(
    (slot) => zuMinuten(slot) > zuMinuten(wert.start),
  )

  const handleStart = (start: string | null) => {
    if (!start) return
    // Endzeit anpassen, falls sie nun nicht mehr nach der Startzeit liegt.
    const ende =
      zuMinuten(wert.ende) > zuMinuten(start)
        ? wert.ende
        : minutenZuZeit(zuMinuten(start) + INTERVALL_MINUTEN)
    onChange({ start, ende })
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="text-xs text-muted-foreground">Von</label>
          <Select value={wert.start} onValueChange={handleStart}>
            <SelectTrigger className="w-full">
              <Clock className="size-4 text-muted-foreground" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {startSlots.map((slot) => (
                <SelectItem key={slot} value={slot}>
                  {slot} Uhr
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs text-muted-foreground">Bis</label>
          <Select
            value={wert.ende}
            onValueChange={(ende) =>
              ende && onChange({ start: wert.start, ende })
            }
          >
            <SelectTrigger className="w-full">
              <Clock className="size-4 text-muted-foreground" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {endeSlots.map((slot) => (
                <SelectItem key={slot} value={slot}>
                  {slot} Uhr
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <p className="text-sm text-muted-foreground">
        Dauer:{" "}
        <span className="font-medium text-foreground">
          {formatiereDauer(wert.start, wert.ende)}
        </span>
      </p>
    </div>
  )
}

/** 570 -> "09:30". */
function minutenZuZeit(m: number): string {
  const stunden = String(Math.floor(m / 60)).padStart(2, "0")
  const minuten = String(m % 60).padStart(2, "0")
  return `${stunden}:${minuten}`
}
