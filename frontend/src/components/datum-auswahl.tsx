import { useState } from "react"
import { CalendarIcon } from "lucide-react"
import { format } from "date-fns"
import { de } from "date-fns/locale"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

/** Tagesbeginn (Mitternacht) — für den Vergleich „nicht in der Vergangenheit". */
function heuteBeginn(): Date {
  const jetzt = new Date()
  return new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate())
}

interface DatumAuswahlProps {
  wert: Date
  onChange: (datum: Date) => void
}

/**
 * CLVN-008 — Datum auswählen.
 * Datumspicker mit vorausgewähltem heutigem Datum; vergangene Tage sind gesperrt.
 */
export function DatumAuswahl({ wert, onChange }: DatumAuswahlProps) {
  const [offen, setOffen] = useState(false)

  return (
    <Popover open={offen} onOpenChange={setOffen}>
      <PopoverTrigger
        render={
          <Button variant="outline" className="w-full justify-start gap-2" />
        }
      >
        <CalendarIcon className="size-4" />
        {format(wert, "EEEE, d. MMMM yyyy", { locale: de })}
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          required
          selected={wert}
          onSelect={(datum) => {
            onChange(datum)
            setOffen(false)
          }}
          defaultMonth={wert}
          disabled={{ before: heuteBeginn() }}
          locale={de}
        />
      </PopoverContent>
    </Popover>
  )
}
