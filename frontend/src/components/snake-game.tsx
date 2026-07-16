import { useCallback, useEffect, useRef, useState } from "react"
import { Gamepad2, X } from "lucide-react"
import { Button } from "@/components/ui/button"

const RASTER = 20 // Zellen pro Achse
const ZELLE = 18 // Pixel pro Zelle
const START_TEMPO = 130 // ms pro Schritt

type Punkt = { x: number; y: number }
type Richtung = "hoch" | "runter" | "links" | "rechts"

const RICHTUNGEN: Record<Richtung, Punkt> = {
  hoch: { x: 0, y: -1 },
  runter: { x: 0, y: 1 },
  links: { x: -1, y: 0 },
  rechts: { x: 1, y: 0 },
}

const GEGENRICHTUNG: Record<Richtung, Richtung> = {
  hoch: "runter",
  runter: "hoch",
  links: "rechts",
  rechts: "links",
}

const TASTEN: Record<string, Richtung> = {
  ArrowUp: "hoch",
  ArrowDown: "runter",
  ArrowLeft: "links",
  ArrowRight: "rechts",
  w: "hoch",
  s: "runter",
  a: "links",
  d: "rechts",
}

/** Liest eine CSS-Variable des aktuellen Themes aus (z. B. `--primary`). */
function themeFarbe(name: string, fallback: string): string {
  if (typeof window === "undefined") return fallback
  const wert = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return wert || fallback
}

function zufallsFutter(schlange: Punkt[]): Punkt {
  let futter: Punkt
  do {
    futter = {
      x: Math.floor(Math.random() * RASTER),
      y: Math.floor(Math.random() * RASTER),
    }
  } while (schlange.some((s) => s.x === futter.x && s.y === futter.y))
  return futter
}

const START_SCHLANGE: Punkt[] = [
  { x: 8, y: 10 },
  { x: 7, y: 10 },
  { x: 6, y: 10 },
]

/**
 * Verstecktes Mini-Spiel (3× Klick auf den Darstellungs-Button): klassisches
 * Snake auf einem Canvas. Steuerung per Pfeiltasten oder WASD, ESC schließt.
 */
export function SnakeGame({ onEnde }: { onEnde: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const schlangeRef = useRef<Punkt[]>(START_SCHLANGE)
  const futterRef = useRef<Punkt>({ x: 14, y: 10 })
  const richtungRef = useRef<Richtung>("rechts")
  // Nächste Richtung puffern, damit pro Schritt nur einmal gedreht wird.
  const naechsteRichtungRef = useRef<Richtung>("rechts")

  const [punkte, setPunkte] = useState(0)
  const [vorbei, setVorbei] = useState(false)
  const [laeuft, setLaeuft] = useState(true)

  const zeichnen = useCallback(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return

    const groesse = RASTER * ZELLE
    ctx.clearRect(0, 0, groesse, groesse)

    // Hintergrund-Raster.
    ctx.fillStyle = themeFarbe("--muted", "#f1f1f1")
    ctx.fillRect(0, 0, groesse, groesse)
    ctx.strokeStyle = themeFarbe("--border", "#e2e2e2")
    ctx.lineWidth = 1
    for (let i = 1; i < RASTER; i++) {
      ctx.beginPath()
      ctx.moveTo(i * ZELLE, 0)
      ctx.lineTo(i * ZELLE, groesse)
      ctx.moveTo(0, i * ZELLE)
      ctx.lineTo(groesse, i * ZELLE)
      ctx.stroke()
    }

    // Futter.
    const futter = futterRef.current
    ctx.fillStyle = themeFarbe("--destructive", "#e5484d")
    ctx.beginPath()
    ctx.arc(
      futter.x * ZELLE + ZELLE / 2,
      futter.y * ZELLE + ZELLE / 2,
      ZELLE / 2.6,
      0,
      Math.PI * 2,
    )
    ctx.fill()

    // Schlange.
    const kopfFarbe = themeFarbe("--primary", "#6d28d9")
    const koerperFarbe = themeFarbe("--accent-foreground", "#7c3aed")
    schlangeRef.current.forEach((glied, i) => {
      ctx.fillStyle = i === 0 ? kopfFarbe : koerperFarbe
      const pad = i === 0 ? 1 : 2
      ctx.beginPath()
      ctx.roundRect(
        glied.x * ZELLE + pad,
        glied.y * ZELLE + pad,
        ZELLE - pad * 2,
        ZELLE - pad * 2,
        4,
      )
      ctx.fill()
    })
  }, [])

  const neustart = useCallback(() => {
    schlangeRef.current = START_SCHLANGE
    richtungRef.current = "rechts"
    naechsteRichtungRef.current = "rechts"
    futterRef.current = zufallsFutter(START_SCHLANGE)
    setPunkte(0)
    setVorbei(false)
    setLaeuft(true)
  }, [])

  // Spiel-Loop.
  useEffect(() => {
    if (vorbei || !laeuft) return

    const schritt = () => {
      const richtung = naechsteRichtungRef.current
      richtungRef.current = richtung
      const delta = RICHTUNGEN[richtung]
      const alt = schlangeRef.current
      const kopf = { x: alt[0].x + delta.x, y: alt[0].y + delta.y }

      // Kollision mit Wand oder sich selbst.
      const wand = kopf.x < 0 || kopf.y < 0 || kopf.x >= RASTER || kopf.y >= RASTER
      const selbst = alt.some((s) => s.x === kopf.x && s.y === kopf.y)
      if (wand || selbst) {
        setVorbei(true)
        return
      }

      const gefressen = kopf.x === futterRef.current.x && kopf.y === futterRef.current.y
      const neu = [kopf, ...alt]
      if (gefressen) {
        setPunkte((p) => p + 1)
        futterRef.current = zufallsFutter(neu)
      } else {
        neu.pop()
      }
      schlangeRef.current = neu
      zeichnen()
    }

    // Tempo steigt leicht mit der Punktzahl.
    const tempo = Math.max(60, START_TEMPO - punkte * 4)
    const id = window.setInterval(schritt, tempo)
    return () => window.clearInterval(id)
  }, [vorbei, laeuft, punkte, zeichnen])

  // Initial zeichnen und bei Theme-Wechsel neu rendern.
  useEffect(() => {
    zeichnen()
  }, [zeichnen, vorbei])

  // Tastatursteuerung.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onEnde()
        return
      }
      if (e.key === " ") {
        e.preventDefault()
        setLaeuft((l) => !l)
        return
      }
      const richtung = TASTEN[e.key]
      if (!richtung) return
      e.preventDefault()
      // Keine 180°-Wende erlauben.
      if (richtung !== GEGENRICHTUNG[richtungRef.current]) {
        naechsteRichtungRef.current = richtung
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onEnde])

  const groesse = RASTER * ZELLE

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-[calvin-pop_0.3s_ease-out]"
      onClick={onEnde}
    >
      <div
        className="relative rounded-2xl bg-card p-5 shadow-xl ring-1 ring-border"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between gap-6">
          <div className="flex items-center gap-2 font-semibold">
            <Gamepad2 className="size-5 text-primary" />
            Snake
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-accent px-3 py-0.5 text-sm font-medium text-accent-foreground">
              Punkte: {punkte}
            </span>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Spiel schließen"
              onClick={onEnde}
            >
              <X className="size-4" />
            </Button>
          </div>
        </div>

        <div className="relative">
          <canvas
            ref={canvasRef}
            width={groesse}
            height={groesse}
            className="rounded-lg"
          />

          {(vorbei || !laeuft) && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-lg bg-card/85 backdrop-blur-sm">
              <p className="text-lg font-semibold">
                {vorbei ? "Game Over" : "Pause"}
              </p>
              {vorbei && (
                <p className="text-sm text-muted-foreground">
                  Du hast {punkte} {punkte === 1 ? "Punkt" : "Punkte"} erreicht.
                </p>
              )}
              <Button onClick={vorbei ? neustart : () => setLaeuft(true)}>
                {vorbei ? "Nochmal spielen" : "Weiter"}
              </Button>
            </div>
          )}
        </div>

        <p className="mt-3 text-center text-xs text-muted-foreground">
          Steuerung: Pfeiltasten oder WASD · Leertaste = Pause · ESC = Schließen
        </p>
      </div>
    </div>
  )
}
