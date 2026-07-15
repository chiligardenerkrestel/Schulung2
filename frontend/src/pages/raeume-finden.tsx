import { DoorClosed } from "lucide-react"
import { RaumCard } from "@/components/raum-card"
import { useStandort } from "@/lib/standort-context"
import { getRaeumeByStandort } from "@/lib/mock-data"

// CLVN-003 — Verfügbare Räume am ausgewählten Standort anzeigen.
export function RaeumeFindenPage() {
  const { aktiverStandort } = useStandort()
  const raeume = getRaeumeByStandort(aktiverStandort.id)

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Räume finden</h1>
        <p className="text-muted-foreground">
          Konferenzräume am Standort{" "}
          <span className="font-medium text-foreground">
            {aktiverStandort.name}
          </span>{" "}
          — {raeume.length} {raeume.length === 1 ? "Raum" : "Räume"}
        </p>
      </div>

      {raeume.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed py-16 text-center text-muted-foreground">
          <span className="flex size-14 items-center justify-center rounded-full bg-accent text-primary">
            <DoorClosed className="size-7" />
          </span>
          <p>Für diesen Standort sind noch keine Räume hinterlegt.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {raeume.map((raum, i) => (
            <RaumCard key={raum.id} raum={raum} index={i} />
          ))}
        </div>
      )}
    </div>
  )
}
