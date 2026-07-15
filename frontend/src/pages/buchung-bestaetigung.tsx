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
import { Skeleton } from "@/components/ui/skeleton"
import { Konfetti } from "@/components/konfetti"
import { cn } from "@/lib/utils"
import { useBuchung, useRaum, useStandorte } from "@/lib/queries"

// CLVN-020 — Buchungsbestätigung erhalten.
export function BuchungBestaetigungPage() {
  const { buchungId } = useParams()
  const { data: buchung, isPending, isError } = useBuchung(buchungId)
  const { data: raum } = useRaum(buchung?.raumId)
  const { data: standorte } = useStandorte()

  if (isPending) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <Skeleton className="h-12 rounded-lg" />
        <Skeleton className="h-56 rounded-lg" />
      </div>
    )
  }

  if (isError || !buchung) {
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

  const standort = standorte?.find((s) => s.id === buchung.standortId)
  const datum = new Date(`${buchung.datum}T00:00:00`)

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Konfetti />
      <div className="flex items-center gap-3">
        <div className="animate-pop-in flex size-11 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-lg shadow-emerald-500/30">
          <CircleCheck className="size-6" />
        </div>
        <div className="animate-fade-in-up" style={{ animationDelay: "150ms" }}>
          <h1 className="text-2xl font-semibold tracking-tight">
            Buchung bestätigt
          </h1>
          <p className="text-muted-foreground">
            Dein Konferenzraum ist verbindlich reserviert.
          </p>
        </div>
      </div>

      <Card
        className="animate-fade-in-up"
        style={{ animationDelay: "250ms" }}
      >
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

      <div
        className="animate-fade-in-up flex gap-3"
        style={{ animationDelay: "350ms" }}
      >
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
          Weiteren Raum buchen
        </Link>
      </div>
    </div>
  )
}
