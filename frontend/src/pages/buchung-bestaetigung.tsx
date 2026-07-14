import { format } from "date-fns"
import { de } from "date-fns/locale"
import { ArrowLeft, CalendarCheck, CircleCheck, Clock, MapPin } from "lucide-react"
import { Link, useParams } from "react-router-dom"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import { useBuchungen } from "@/lib/buchungen-context"
import { RAEUME, STANDORTE } from "@/lib/mock-data"

// CLVN-020 — Buchungsbestätigung erhalten.
export function BuchungBestaetigungPage() {
  const { buchungId } = useParams()
  const { getBuchung } = useBuchungen()
  const buchung = buchungId ? getBuchung(buchungId) : undefined

  if (!buchung) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <p className="text-muted-foreground">Buchung nicht gefunden.</p>
        <Link
          to="/buchungen"
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          <ArrowLeft className="size-4" />
          Zu meinen Buchungen
        </Link>
      </div>
    )
  }

  const raum = RAEUME.find((r) => r.id === buchung.raumId)
  const standort = STANDORTE.find((s) => s.id === buchung.standortId)
  const datum = new Date(`${buchung.datum}T00:00:00`)

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950">
          <CircleCheck className="size-6" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Buchung bestätigt
          </h1>
          <p className="text-muted-foreground">
            Dein Konferenzraum ist verbindlich reserviert.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{buchung.titel}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div className="flex items-center gap-2">
            <MapPin className="size-4 text-muted-foreground" />
            <span>
              <span className="font-medium">{raum?.name}</span>
              {standort && <> · {standort.name}</>}
              {raum && <> · {raum.etage}, Raum {raum.raumnummer}</>}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <CalendarCheck className="size-4 text-muted-foreground" />
            <span>{format(datum, "EEEE, d. MMMM yyyy", { locale: de })}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="size-4 text-muted-foreground" />
            <span>
              {buchung.start} – {buchung.ende} Uhr
            </span>
          </div>

          {buchung.notiz && (
            <>
              <Separator />
              <p className="text-muted-foreground">{buchung.notiz}</p>
            </>
          )}
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Link to="/buchungen" className={cn(buttonVariants())}>
          Zu meinen Buchungen
        </Link>
        <Link to="/" className={cn(buttonVariants({ variant: "outline" }))}>
          Weiteren Raum buchen
        </Link>
      </div>
    </div>
  )
}
