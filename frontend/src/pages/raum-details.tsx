import { useState } from "react"
import { format } from "date-fns"
import { ArrowLeft, CircleCheck, CircleX, MapPin, Users } from "lucide-react"
import { Link, useParams } from "react-router-dom"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { DatumAuswahl } from "@/components/datum-auswahl"
import { ZeitraumAuswahl, type Zeitraum } from "@/components/zeitraum-auswahl"
import { cn } from "@/lib/utils"
import {
  pruefeVerfuegbarkeit,
  RAEUME,
  type Verfuegbarkeitsergebnis,
} from "@/lib/mock-data"

// CLVN-006 — Raumdetails einsehen (von der Raumübersicht aus erreichbar).
export function RaumDetailsPage() {
  const { raumId } = useParams()
  const raum = RAEUME.find((r) => r.id === raumId)
  // CLVN-008: heutiges Datum vorausgewählt, bleibt im Buchungsprozess sichtbar.
  const [datum, setDatum] = useState<Date>(() => new Date())
  // CLVN-009: Zeitraum mit sinnvollem Standardwert; wird für die
  // Verfügbarkeitsprüfung (CLVN-010) übernommen.
  const [zeitraum, setZeitraum] = useState<Zeitraum>({
    start: "09:00",
    ende: "10:00",
  })
  // CLVN-010: Ergebnis der Verfügbarkeitsprüfung (null = noch nicht geprüft).
  const [ergebnis, setErgebnis] = useState<Verfuegbarkeitsergebnis | null>(null)

  // Ergebnis verwerfen, sobald sich Datum oder Zeitraum ändert.
  const handleDatum = (neu: Date) => {
    setDatum(neu)
    setErgebnis(null)
  }
  const handleZeitraum = (neu: Zeitraum) => {
    setZeitraum(neu)
    setErgebnis(null)
  }

  if (!raum) {
    return (
      <div className="space-y-4">
        <p className="text-muted-foreground">Raum nicht gefunden.</p>
        <Button render={<Link to="/" />} variant="outline">
          <ArrowLeft className="size-4" />
          Zur Raumübersicht
        </Button>
      </div>
    )
  }

  const verfuegbar = raum.status === "verfuegbar"

  const pruefen = () =>
    setErgebnis(
      pruefeVerfuegbarkeit(
        raum,
        format(datum, "yyyy-MM-dd"),
        zeitraum.start,
        zeitraum.ende,
      ),
    )

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        to="/"
        className="flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Zur Raumübersicht
      </Link>

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-2xl">{raum.name}</CardTitle>
            <Badge variant="outline" className="gap-1.5">
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  verfuegbar ? "bg-emerald-500" : "bg-rose-500",
                )}
              />
              {verfuegbar ? "Verfügbar" : "Belegt"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-wrap gap-6 text-sm">
            <div className="flex items-center gap-2">
              <Users className="size-4 text-muted-foreground" />
              <span>
                <span className="font-medium">{raum.kapazitaet}</span> Personen
              </span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="size-4 text-muted-foreground" />
              <span>
                {raum.etage} · Raum {raum.raumnummer}
              </span>
            </div>
          </div>

          <Separator />

          <div className="space-y-2">
            <h2 className="text-sm font-medium">Ausstattung</h2>
            <div className="flex flex-wrap gap-1.5">
              {raum.ausstattung.map((merkmal) => (
                <Badge key={merkmal} variant="secondary">
                  {merkmal}
                </Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Meeting planen</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium">Datum</label>
            <DatumAuswahl wert={datum} onChange={handleDatum} />
          </div>

          <Separator />

          <div className="space-y-2">
            <label className="text-sm font-medium">Zeitraum</label>
            <ZeitraumAuswahl wert={zeitraum} onChange={handleZeitraum} />
          </div>

          <Button className="w-full" onClick={pruefen}>
            Verfügbarkeit prüfen
          </Button>

          {ergebnis &&
            (ergebnis.verfuegbar ? (
              <Alert className="border-emerald-500/50 text-emerald-700 dark:text-emerald-400 [&>svg]:text-emerald-600">
                <CircleCheck />
                <AlertTitle>Raum ist verfügbar</AlertTitle>
                <AlertDescription className="text-emerald-700/90 dark:text-emerald-400/90">
                  {raum.name} ist am {format(datum, "dd.MM.yyyy")} von{" "}
                  {zeitraum.start} bis {zeitraum.ende} Uhr frei.
                </AlertDescription>
              </Alert>
            ) : (
              <Alert variant="destructive">
                <CircleX />
                <AlertTitle>Raum ist nicht verfügbar</AlertTitle>
                <AlertDescription>
                  Im gewählten Zeitraum bestehen bereits Buchungen:
                  <ul className="mt-1 list-inside list-disc">
                    {ergebnis.konflikte.map((k, i) => (
                      <li key={i}>
                        {k.start}–{k.ende} Uhr · {k.titel}
                      </li>
                    ))}
                  </ul>
                </AlertDescription>
              </Alert>
            ))}

          {ergebnis?.verfuegbar && (
            <Button variant="outline" className="w-full" disabled>
              Weiter zur Buchung (folgt in CLVN-016)
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
