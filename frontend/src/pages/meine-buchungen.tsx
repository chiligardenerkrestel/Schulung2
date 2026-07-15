import { format } from "date-fns"
import { de } from "date-fns/locale"
import { CalendarClock, Clock, MapPin, TriangleAlert } from "lucide-react"
import { Link } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import { useBuchungen, useRaeume, useStandorte } from "@/lib/queries"
import type { Buchung } from "@/lib/types"

function BuchungKarte({
  buchung,
  raumName,
  standortName,
  vergangen,
  index = 0,
}: {
  buchung: Buchung
  raumName?: string
  standortName?: string
  vergangen: boolean
  index?: number
}) {
  const datum = new Date(`${buchung.datum}T00:00:00`)

  return (
    <Card
      style={{ animationDelay: `${index * 70}ms` }}
      className={cn(
        "animate-fade-in-up relative overflow-hidden border-l-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/10",
        vergangen ? "border-l-muted-foreground/30 opacity-70" : "border-l-primary",
      )}
    >
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base">{buchung.titel}</CardTitle>
          {vergangen && <Badge variant="secondary">Vergangen</Badge>}
        </div>
      </CardHeader>
      <CardContent className="space-y-2 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <MapPin className="size-4" />
          <span>
            <span className="font-medium text-foreground">{raumName}</span>
            {standortName && <> · {standortName}</>}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <CalendarClock className="size-4" />
          <span>{format(datum, "EEEE, d. MMMM yyyy", { locale: de })}</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="size-4" />
          <span>
            {buchung.start} – {buchung.ende} Uhr
          </span>
        </div>
      </CardContent>
    </Card>
  )
}

// CLVN-023 — Übersicht aller eigenen Raumbuchungen.
export function MeineBuchungenPage() {
  const { data: buchungen, isPending, isError } = useBuchungen()
  const { data: raeume } = useRaeume({})
  const { data: standorte } = useStandorte()

  const raumName = (id: string) => raeume?.find((r) => r.id === id)?.name
  const standortName = (id: string) => standorte?.find((s) => s.id === id)?.name

  if (isPending) {
    return (
      <div className="space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Meine Buchungen</h1>
          <p className="text-muted-foreground">Übersicht deiner Raumbuchungen</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-lg" />
          ))}
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed py-16 text-center text-muted-foreground">
        <span className="flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <TriangleAlert className="size-7" />
        </span>
        <p>Buchungen konnten nicht geladen werden. Läuft der Booking Service?</p>
      </div>
    )
  }

  const jetzt = new Date()
  const alsDatum = (b: Buchung, zeit: string) => new Date(`${b.datum}T${zeit}:00`)

  // Anstehend: nächste Buchung zuerst. Vergangen: jüngste zuerst, separat.
  const anstehend = buchungen
    .filter((b) => alsDatum(b, b.ende) >= jetzt)
    .sort((a, b) => +alsDatum(a, a.start) - +alsDatum(b, b.start))
  const vergangen = buchungen
    .filter((b) => alsDatum(b, b.ende) < jetzt)
    .sort((a, b) => +alsDatum(b, b.start) - +alsDatum(a, a.start))

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Meine Buchungen</h1>
        <p className="text-muted-foreground">Übersicht deiner Raumbuchungen</p>
      </div>

      {buchungen.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed py-16 text-center text-muted-foreground">
          <span className="flex size-14 items-center justify-center rounded-full bg-accent text-primary">
            <CalendarClock className="size-7" />
          </span>
          <p>Du hast noch keine Raumbuchungen.</p>
          <Link to="/" className={cn(buttonVariants({ variant: "outline" }))}>
            Raum finden
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {anstehend.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-sm font-medium text-muted-foreground">Anstehend</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {anstehend.map((b, i) => (
                  <BuchungKarte
                    key={b.id}
                    buchung={b}
                    raumName={raumName(b.raumId)}
                    standortName={standortName(b.standortId)}
                    vergangen={false}
                    index={i}
                  />
                ))}
              </div>
            </section>
          )}

          {vergangen.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-sm font-medium text-muted-foreground">Vergangen</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {vergangen.map((b, i) => (
                  <BuchungKarte
                    key={b.id}
                    buchung={b}
                    raumName={raumName(b.raumId)}
                    standortName={standortName(b.standortId)}
                    vergangen
                    index={i}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  )
}
