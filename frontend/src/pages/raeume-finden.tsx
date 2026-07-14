import { useStandort } from "@/lib/standort-context"

// Platzhalter — wird in CLVN-003 (Verfügbare Räume anzeigen) gefüllt.
export function RaeumeFindenPage() {
  const { aktiverStandort } = useStandort()

  return (
    <div className="space-y-2">
      <h1 className="text-2xl font-semibold tracking-tight">Räume finden</h1>
      <p className="text-muted-foreground">
        Verfügbare Konferenzräume am Standort{" "}
        <span className="font-medium text-foreground">
          {aktiverStandort.name}
        </span>
        {" "}werden hier angezeigt (folgt in CLVN-003).
      </p>
    </div>
  )
}
