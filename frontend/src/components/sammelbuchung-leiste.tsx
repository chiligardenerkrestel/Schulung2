import { CalendarPlus, X } from "lucide-react"
import { Link, useLocation } from "react-router-dom"
import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useAuswahl } from "@/lib/auswahl-context"

/**
 * Schwebende Leiste für die Sammelbuchung (CLVN-028).
 * Sichtbar, sobald Räume ausgewählt sind — beim Wechsel des Standorts bleibt die
 * Auswahl erhalten, sodass Räume über Standorte hinweg gesammelt werden können.
 */
export function SammelbuchungLeiste() {
  const { auswahl, anzahl, leeren } = useAuswahl()
  const { pathname } = useLocation()

  // Auf der Sammelbuchungs-Seite selbst ist die Leiste redundant.
  if (anzahl === 0 || pathname === "/sammelbuchung") return null

  const standorte = new Set(auswahl.map((r) => r.standortId)).size

  return (
    <div className="animate-fade-in-up pointer-events-none fixed inset-x-0 bottom-0 z-20 flex justify-center p-4">
      <div className="pointer-events-auto flex items-center gap-3 rounded-full border bg-background/90 py-2 pr-2 pl-4 shadow-lg shadow-primary/10 backdrop-blur-md">
        <span className="text-sm">
          <span className="font-semibold">{anzahl}</span>{" "}
          {anzahl === 1 ? "Raum" : "Räume"}
          <span className="text-muted-foreground">
            {" "}· {standorte} {standorte === 1 ? "Standort" : "Standorte"}
          </span>
        </span>
        <Button variant="ghost" size="sm" onClick={leeren} aria-label="Auswahl leeren">
          <X className="size-4" />
          Leeren
        </Button>
        <Link
          to="/sammelbuchung"
          className={cn(
            buttonVariants({ size: "sm" }),
            "rounded-full transition-transform hover:scale-105 active:scale-95",
          )}
        >
          <CalendarPlus className="size-4" />
          Sammelbuchung
        </Link>
      </div>
    </div>
  )
}
