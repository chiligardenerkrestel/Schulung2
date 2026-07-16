import { useState } from "react"
import { format } from "date-fns"
import { ArrowLeft, CircleCheck, CircleX, MapPin, Users } from "lucide-react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { DatumAuswahl } from "@/components/datum-auswahl"
import { ZeitraumAuswahl, type Zeitraum } from "@/components/zeitraum-auswahl"
import { cn } from "@/lib/utils"
import { ApiError } from "@/lib/api"
import { useBuchungErstellen, useRaum, useVerfuegbarkeit } from "@/lib/queries"

// CLVN-006 — Raumdetails einsehen (von der Raumübersicht aus erreichbar).
export function RaumDetailsPage() {
  const { raumId } = useParams()
  const navigate = useNavigate()
  const { data: raum, isPending, isError } = useRaum(raumId)

  // CLVN-008: heutiges Datum vorausgewählt, bleibt im Buchungsprozess sichtbar.
  const [datum, setDatum] = useState<Date>(() => new Date())
  // CLVN-009: Zeitraum mit sinnvollem Standardwert; wird für die
  // Verfügbarkeitsprüfung (CLVN-010) übernommen.
  const [zeitraum, setZeitraum] = useState<Zeitraum>({ start: "09:00", ende: "10:00" })
  // CLVN-018/019: Meetingtitel (Pflichtfeld) und Fehler beim Absenden.
  const [titel, setTitel] = useState("")
  const [absendeFehler, setAbsendeFehler] = useState<string | null>(null)

  const datumIso = format(datum, "yyyy-MM-dd")
  // CLVN-010: serverseitige Verfügbarkeitsprüfung, nur auf Knopfdruck (enabled:false).
  const verfuegbarkeit = useVerfuegbarkeit(raumId, datumIso, zeitraum.start, zeitraum.ende)
  const buchungErstellen = useBuchungErstellen()

  // Ergebnis der letzten Prüfung für den aktuell gewählten Zeitraum (undefined = noch nicht geprüft).
  const ergebnis = verfuegbarkeit.data

  // Bei Änderung von Datum/Zeitraum wechselt der Query-Key → ergebnis wird automatisch ungültig.
  const handleDatum = (neu: Date) => {
    setDatum(neu)
    setAbsendeFehler(null)
  }
  const handleZeitraum = (neu: Zeitraum) => {
    setZeitraum(neu)
    setAbsendeFehler(null)
  }

  const pruefen = () => {
    setAbsendeFehler(null)
    void verfuegbarkeit.refetch()
  }

  const absenden = () => {
    if (!raum) return
    setAbsendeFehler(null)
    buchungErstellen.mutate(
      {
        raumId: raum.id,
        datum: datumIso,
        start: zeitraum.start,
        ende: zeitraum.ende,
        titel: titel.trim(),
      },
      {
        onSuccess: (buchung) => navigate(`/buchung/${buchung.id}`),
        onError: (fehler) => {
          if (fehler instanceof ApiError && fehler.status === 409) {
            // QS-2: Raum wurde zwischenzeitlich belegt → Konflikte neu anzeigen.
            setAbsendeFehler(
              "Der Raum wurde zwischenzeitlich belegt. Bitte wähle einen anderen Zeitraum.",
            )
            void verfuegbarkeit.refetch()
          } else {
            setAbsendeFehler(
              "Die Buchung konnte nicht gespeichert werden. Bitte versuche es erneut.",
            )
          }
        },
      },
    )
  }

  if (isPending) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <Skeleton className="h-48 rounded-lg" />
        <Skeleton className="h-64 rounded-lg" />
      </div>
    )
  }

  if (isError || !raum) {
    return (
      <div className="space-y-4">
        <p className="text-muted-foreground">Raum nicht gefunden.</p>
        <Link to="/" className={cn(buttonVariants({ variant: "outline" }))}>
          <ArrowLeft className="size-4" />
          Zur Raumübersicht
        </Link>
      </div>
    )
  }

  const verfuegbar = raum.status === "verfuegbar"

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
            <Badge
              variant="outline"
              className={cn(
                "gap-1.5 border-transparent",
                verfuegbar
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                  : "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
              )}
            >
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  verfuegbar
                    ? "bg-emerald-500 shadow-[0_0_0_3px] shadow-emerald-500/20"
                    : "bg-rose-500 shadow-[0_0_0_3px] shadow-rose-500/20",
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

          <Button
            className="w-full transition-transform hover:scale-[1.02] active:scale-95"
            onClick={pruefen}
            disabled={verfuegbarkeit.isFetching}
          >
            {verfuegbarkeit.isFetching ? "Prüfe…" : "Verfügbarkeit prüfen"}
          </Button>

          {verfuegbarkeit.isError && (
            <Alert variant="destructive">
              <CircleX />
              <AlertTitle>Prüfung fehlgeschlagen</AlertTitle>
              <AlertDescription>
                Die Verfügbarkeit konnte nicht geprüft werden. Läuft der Booking Service?
              </AlertDescription>
            </Alert>
          )}

          {ergebnis &&
            (ergebnis.verfuegbar ? (
              <Alert className="animate-fade-in-up border-emerald-500/50 text-emerald-700 dark:text-emerald-400 [&>svg]:animate-[bounce-soft_1s_ease-in-out] [&>svg]:text-emerald-600">
                <CircleCheck />
                <AlertTitle>Raum ist verfügbar</AlertTitle>
                <AlertDescription className="text-emerald-700/90 dark:text-emerald-400/90">
                  {raum.name} ist am {format(datum, "dd.MM.yyyy")} von{" "}
                  {zeitraum.start} bis {zeitraum.ende} Uhr frei.
                </AlertDescription>
              </Alert>
            ) : (
              <Alert
                variant="destructive"
                className="animate-fade-in-up [&>svg]:animate-[wiggle_0.4s_ease-in-out]"
              >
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

          {/* Außerhalb des Verfügbar-Blocks: bleibt sichtbar, auch wenn ein 409
              den Verfügbarkeitsstatus per refetch auf "belegt" zurücksetzt (QS-2). */}
          {absendeFehler && (
            <Alert variant="destructive">
              <CircleX />
              <AlertTitle>Buchung fehlgeschlagen</AlertTitle>
              <AlertDescription>{absendeFehler}</AlertDescription>
            </Alert>
          )}

          {ergebnis?.verfuegbar && (
            <>
              <Separator />
              <div className="space-y-2">
                <label htmlFor="titel" className="text-sm font-medium">
                  Meetingtitel
                </label>
                <Input
                  id="titel"
                  value={titel}
                  onChange={(e) => setTitel(e.target.value)}
                  placeholder="z.B. Team-Meeting Projekt Calvin"
                />
              </div>

              <Button
                className="w-full transition-transform hover:scale-[1.02] active:scale-95"
                onClick={absenden}
                disabled={titel.trim() === "" || buchungErstellen.isPending}
              >
                {buchungErstellen.isPending ? "Speichere…" : "Buchung absenden"}
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
