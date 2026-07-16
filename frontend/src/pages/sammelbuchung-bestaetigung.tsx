import { format } from "date-fns"
import { de } from "date-fns/locale"
import { ArrowLeft, CalendarCheck, CircleCheck, Clock, MapPin } from "lucide-react"
import { Link, useParams } from "react-router-dom"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Konfetti } from "@/components/konfetti"
import { cn } from "@/lib/utils"
import { useRaeume, useSammelbuchung, useStandorte } from "@/lib/queries"

// CLVN-028 — Bestätigung einer Sammelbuchung: alle gemeinsam gebuchten Räume.
export function SammelbuchungBestaetigungPage() {
  const { gruppeId } = useParams()
  const { data: sammelbuchung, isPending, isError } = useSammelbuchung(gruppeId)
  const { data: raeume } = useRaeume({})
  const { data: standorte } = useStandorte()

  if (isPending) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <Skeleton className="h-12 rounded-lg" />
        <Skeleton className="h-56 rounded-lg" />
      </div>
    )
  }

  if (isError || !sammelbuchung || sammelbuchung.buchungen.length === 0) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <p className="text-muted-foreground">Sammelbuchung nicht gefunden.</p>
        <Link to="/buchungen" className={cn(buttonVariants({ variant: "outline" }))}>
          <ArrowLeft className="size-4" />
          Zu meinen Buchungen
        </Link>
      </div>
    )
  }

  const { buchungen } = sammelbuchung
  const erste = buchungen[0]
  const datum = new Date(`${erste.datum}T00:00:00`)
  const raumName = (id: string) => raeume?.find((r) => r.id === id)?.name ?? id
  const raumInfo = (id: string) => raeume?.find((r) => r.id === id)
  const standortName = (id: string) => standorte?.find((s) => s.id === id)?.name

  // Nach Standort gruppieren (Reihenfolge des ersten Auftretens bewahren).
  const gruppen: { standortId: string; raumIds: string[] }[] = []
  for (const b of buchungen) {
    const g = gruppen.find((x) => x.standortId === b.standortId)
    if (g) g.raumIds.push(b.raumId)
    else gruppen.push({ standortId: b.standortId, raumIds: [b.raumId] })
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Konfetti />
      <div className="flex items-center gap-3">
        <div className="animate-pop-in flex size-11 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-lg shadow-emerald-500/30">
          <CircleCheck className="size-6" />
        </div>
        <div className="animate-fade-in-up" style={{ animationDelay: "150ms" }}>
          <h1 className="text-2xl font-semibold tracking-tight">Sammelbuchung bestätigt</h1>
          <p className="text-muted-foreground">
            {buchungen.length} Räume an {gruppen.length}{" "}
            {gruppen.length === 1 ? "Standort" : "Standorten"} verbindlich reserviert.
          </p>
        </div>
      </div>

      <Card className="animate-fade-in-up" style={{ animationDelay: "250ms" }}>
        <CardHeader>
          <CardTitle className="text-lg">{erste.titel}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div className="flex items-center gap-2">
            <CalendarCheck className="size-4 text-muted-foreground" />
            <span>{format(datum, "EEEE, d. MMMM yyyy", { locale: de })}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="size-4 text-muted-foreground" />
            <span>
              {erste.start} – {erste.ende} Uhr
            </span>
          </div>

          <Separator />

          <div className="space-y-4">
            {gruppen.map((gruppe) => (
              <div key={gruppe.standortId} className="space-y-1.5">
                <div className="flex items-center gap-1.5 font-medium">
                  <MapPin className="size-4 text-muted-foreground" />
                  {standortName(gruppe.standortId) ?? gruppe.standortId}
                </div>
                <ul className="ml-5.5 space-y-1 text-muted-foreground">
                  {gruppe.raumIds.map((id) => {
                    const info = raumInfo(id)
                    return (
                      <li key={id}>
                        <span className="font-medium text-foreground">{raumName(id)}</span>
                        {info && <> · {info.etage}, Raum {info.raumnummer}</>}
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </div>

          {erste.notiz && (
            <>
              <Separator />
              <p className="text-muted-foreground">{erste.notiz}</p>
            </>
          )}
        </CardContent>
      </Card>

      <div className="animate-fade-in-up flex gap-3" style={{ animationDelay: "350ms" }}>
        <Link
          to="/buchungen"
          className={cn(
            buttonVariants(),
            "transition-transform hover:-translate-y-0.5 hover:scale-105",
          )}
        >
          Zu meinen Buchungen
        </Link>
        <Link
          to="/"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "transition-transform hover:-translate-y-0.5 hover:scale-105",
          )}
        >
          Weitere Räume buchen
        </Link>
      </div>
    </div>
  )
}
