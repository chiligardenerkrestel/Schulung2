import { useState } from "react"
import { format } from "date-fns"
import {
  CalendarPlus,
  CircleCheck,
  CircleX,
  DoorClosed,
  Layers,
  MapPin,
  Users,
  X,
} from "lucide-react"
import { Link, useNavigate } from "react-router-dom"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { DatumAuswahl } from "@/components/datum-auswahl"
import { ZeitraumAuswahl, type Zeitraum } from "@/components/zeitraum-auswahl"
import { cn } from "@/lib/utils"
import { api, ApiError } from "@/lib/api"
import { useSammelbuchungErstellen } from "@/lib/queries"
import { useAuswahl } from "@/lib/auswahl-context"
import { useStandort } from "@/lib/standort-context"
import type { RaumKonflikt, Verfuegbarkeitsergebnis } from "@/lib/types"

// CLVN-028 — Mehrere Räume an unterschiedlichen Standorten gleichzeitig buchen.
export function SammelbuchungPage() {
  const { auswahl, anzahl, entfernen, leeren } = useAuswahl()
  const { standorte } = useStandort()
  const navigate = useNavigate()

  const [datum, setDatum] = useState<Date>(() => new Date())
  const [zeitraum, setZeitraum] = useState<Zeitraum>({ start: "09:00", ende: "10:00" })
  const [titel, setTitel] = useState("")
  const [notiz, setNotiz] = useState("")
  const [absendeFehler, setAbsendeFehler] = useState<string | null>(null)
  // Ergebnis der letzten Verfügbarkeitsprüfung bzw. Konflikte je Raum-ID.
  const [pruefergebnis, setPruefergebnis] = useState<Record<string, Verfuegbarkeitsergebnis>>({})
  const [konflikte, setKonflikte] = useState<Record<string, RaumKonflikt>>({})
  const [prueft, setPrueft] = useState(false)

  const sammel = useSammelbuchungErstellen()
  const datumIso = format(datum, "yyyy-MM-dd")
  const standortName = (id: string) => standorte.find((s) => s.id === id)?.name ?? id

  // Räume nach Standort gruppieren (Reihenfolge des ersten Auftretens bewahren).
  const gruppen: { standortId: string; raeume: typeof auswahl }[] = []
  for (const raum of auswahl) {
    const gruppe = gruppen.find((g) => g.standortId === raum.standortId)
    if (gruppe) gruppe.raeume.push(raum)
    else gruppen.push({ standortId: raum.standortId, raeume: [raum] })
  }

  // Jede Änderung an Zeit/Datum/Auswahl entwertet die letzte Prüfung.
  const zuruecksetzen = () => {
    setPruefergebnis({})
    setKonflikte({})
    setAbsendeFehler(null)
  }
  const handleDatum = (neu: Date) => {
    setDatum(neu)
    zuruecksetzen()
  }
  const handleZeitraum = (neu: Zeitraum) => {
    setZeitraum(neu)
    zuruecksetzen()
  }

  const pruefen = async () => {
    zuruecksetzen()
    setPrueft(true)
    try {
      const ergebnisse = await Promise.all(
        auswahl.map((r) =>
          api
            .verfuegbarkeit(r.id, datumIso, zeitraum.start, zeitraum.ende)
            .then((e) => [r.id, e] as const),
        ),
      )
      setPruefergebnis(Object.fromEntries(ergebnisse))
    } catch {
      setAbsendeFehler("Die Verfügbarkeit konnte nicht geprüft werden. Läuft der Booking Service?")
    } finally {
      setPrueft(false)
    }
  }

  const absenden = () => {
    setAbsendeFehler(null)
    setKonflikte({})
    sammel.mutate(
      {
        raumIds: auswahl.map((r) => r.id),
        datum: datumIso,
        start: zeitraum.start,
        ende: zeitraum.ende,
        titel: titel.trim(),
        notiz: notiz.trim() || undefined,
      },
      {
        onSuccess: (ergebnis) => {
          leeren()
          navigate(`/sammelbuchung/${ergebnis.gruppeId}`)
        },
        onError: (fehler) => {
          if (fehler instanceof ApiError && fehler.status === 409) {
            const eintraege = (fehler.raumKonflikte ?? []).map((k) => [k.raumId, k] as const)
            setKonflikte(Object.fromEntries(eintraege))
            setPruefergebnis({})
            setAbsendeFehler(
              "Einige Räume sind im gewählten Zeitraum belegt. Bitte passe den Zeitraum oder die Auswahl an.",
            )
          } else {
            setAbsendeFehler(
              "Die Sammelbuchung konnte nicht gespeichert werden. Bitte versuche es erneut.",
            )
          }
        },
      },
    )
  }

  if (anzahl === 0) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Sammelbuchung</h1>
          <p className="text-muted-foreground">
            Mehrere Räume — auch an unterschiedlichen Standorten — in einem Vorgang buchen.
          </p>
        </div>
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed py-16 text-center text-muted-foreground">
          <span className="flex size-14 items-center justify-center rounded-full bg-accent text-primary">
            <Layers className="size-7" />
          </span>
          <p>
            Noch keine Räume ausgewählt. Wähle in der Raumübersicht Räume über{" "}
            <span className="font-medium text-foreground">„Sammelbuchung"</span> aus.
          </p>
          <Link to="/" className={cn(buttonVariants({ variant: "outline" }))}>
            Räume finden
          </Link>
        </div>
      </div>
    )
  }

  const statusFuer = (raumId: string): "verfuegbar" | "belegt" | null => {
    if (konflikte[raumId]) return "belegt"
    const e = pruefergebnis[raumId]
    if (e) return e.verfuegbar ? "verfuegbar" : "belegt"
    return null
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Sammelbuchung</h1>
        <p className="text-muted-foreground">
          {anzahl} {anzahl === 1 ? "Raum" : "Räume"} an {gruppen.length}{" "}
          {gruppen.length === 1 ? "Standort" : "Standorten"} — gemeinsam für ein Zeitfenster buchen.
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-lg">Ausgewählte Räume</CardTitle>
            <Button variant="ghost" size="sm" onClick={leeren}>
              <X className="size-4" />
              Alle entfernen
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          {gruppen.map((gruppe) => (
            <div key={gruppe.standortId} className="space-y-2">
              <div className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
                <MapPin className="size-4" />
                {standortName(gruppe.standortId)}
              </div>
              <ul className="space-y-2">
                {gruppe.raeume.map((raum) => {
                  const status = statusFuer(raum.id)
                  return (
                    <li
                      key={raum.id}
                      className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate font-medium">{raum.name}</span>
                          {status === "verfuegbar" && (
                            <Badge
                              variant="outline"
                              className="gap-1 border-transparent bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                            >
                              <CircleCheck className="size-3" />
                              Frei
                            </Badge>
                          )}
                          {status === "belegt" && (
                            <Badge
                              variant="outline"
                              className="gap-1 border-transparent bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                            >
                              <CircleX className="size-3" />
                              Belegt
                            </Badge>
                          )}
                        </div>
                        <div className="mt-0.5 flex items-center gap-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Users className="size-3" />
                            {raum.kapazitaet}
                          </span>
                          <span>
                            {raum.etage} · Raum {raum.raumnummer}
                          </span>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => entfernen(raum.id)}
                        aria-label={`${raum.name} entfernen`}
                      >
                        <X className="size-4" />
                      </Button>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <DoorClosed className="size-3.5" />
            Weitere Räume fügst du in der Raumübersicht hinzu — die Auswahl bleibt beim
            Standortwechsel erhalten.
          </p>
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
            variant="outline"
            className="w-full"
            onClick={() => void pruefen()}
            disabled={prueft}
          >
            {prueft ? "Prüfe…" : "Verfügbarkeit prüfen"}
          </Button>

          {absendeFehler && (
            <Alert variant="destructive">
              <CircleX />
              <AlertTitle>Sammelbuchung nicht möglich</AlertTitle>
              <AlertDescription className="space-y-2">
                <p>{absendeFehler}</p>
                {Object.values(konflikte).length > 0 && (
                  <ul className="list-inside list-disc">
                    {Object.values(konflikte).map((k) => (
                      <li key={k.raumId}>
                        <span className="font-medium">{k.raumName}</span>:{" "}
                        {k.konflikte.map((b) => `${b.start}–${b.ende} Uhr`).join(", ")}
                      </li>
                    ))}
                  </ul>
                )}
              </AlertDescription>
            </Alert>
          )}

          <Separator />

          <div className="space-y-2">
            <label htmlFor="titel" className="text-sm font-medium">
              Meetingtitel
            </label>
            <Input
              id="titel"
              value={titel}
              onChange={(e) => setTitel(e.target.value)}
              placeholder="z.B. Verteiltes Team-Meeting"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="notiz" className="text-sm font-medium">
              Notiz <span className="text-muted-foreground">(optional)</span>
            </label>
            <Input
              id="notiz"
              value={notiz}
              onChange={(e) => setNotiz(e.target.value)}
              placeholder="z.B. Hybrid, an jedem Standort ein Raum"
            />
          </div>

          <Button
            className="w-full transition-transform hover:scale-[1.02] active:scale-95"
            onClick={absenden}
            disabled={titel.trim() === "" || sammel.isPending}
          >
            <CalendarPlus className="size-4" />
            {sammel.isPending
              ? "Buche…"
              : `${anzahl} ${anzahl === 1 ? "Raum" : "Räume"} verbindlich buchen`}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
