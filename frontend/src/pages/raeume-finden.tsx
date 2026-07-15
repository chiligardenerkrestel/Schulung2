import { DoorClosed, TriangleAlert } from "lucide-react"
import { RaumCard } from "@/components/raum-card"
import { Skeleton } from "@/components/ui/skeleton"
import { useStandort } from "@/lib/standort-context"
import { useRaeume } from "@/lib/queries"

// CLVN-003 — Verfügbare Räume am ausgewählten Standort anzeigen.
export function RaeumeFindenPage() {
  const { aktiveId, aktiverStandort } = useStandort()
  const { data: raeume, isPending, isError } = useRaeume({ standortId: aktiveId })

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Räume finden</h1>
        <p className="text-muted-foreground">
          Konferenzräume am Standort{" "}
          <span className="font-medium text-foreground">
            {aktiverStandort?.name ?? "…"}
          </span>
          {raeume ? <> — {raeume.length} {raeume.length === 1 ? "Raum" : "Räume"}</> : null}
        </p>
      </div>

      {isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-48 rounded-lg" />
          ))}
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed py-16 text-center text-muted-foreground">
          <span className="flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <TriangleAlert className="size-7" />
          </span>
          <p>Räume konnten nicht geladen werden. Läuft der Booking Service?</p>
        </div>
      ) : raeume.length === 0 ? (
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
