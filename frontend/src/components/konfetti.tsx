import { useMemo } from "react"

// Verspielter Konfetti-Regen — z.B. als Belohnung nach einer erfolgreichen Buchung.
const FARBEN = [
  "var(--primary)",
  "oklch(0.72 0.18 155)", // grün
  "oklch(0.75 0.18 55)", // gelb-orange
  "oklch(0.7 0.2 350)", // pink
  "oklch(0.68 0.16 230)", // blau
]

export function Konfetti({ anzahl = 60 }: { anzahl?: number }) {
  // Positionen/Timings einmalig festlegen, damit sie beim Re-Render stabil bleiben.
  const stuecke = useMemo(
    () =>
      Array.from({ length: anzahl }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        farbe: FARBEN[i % FARBEN.length],
        verzoegerung: Math.random() * 0.6,
        dauer: 2.4 + Math.random() * 1.6,
        groesse: 6 + Math.random() * 6,
        rund: Math.random() > 0.5,
        drift: (Math.random() - 0.5) * 40,
      })),
    [anzahl],
  )

  return (
    <div
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      aria-hidden
    >
      {stuecke.map((s) => (
        <span
          key={s.id}
          className="absolute top-0 block"
          style={{
            left: `${s.left}%`,
            width: `${s.groesse}px`,
            height: `${s.groesse * (s.rund ? 1 : 1.6)}px`,
            backgroundColor: s.farbe,
            borderRadius: s.rund ? "9999px" : "2px",
            transform: `translateX(${s.drift}px)`,
            animation: `confetti-fall ${s.dauer}s linear ${s.verzoegerung}s forwards`,
          }}
        />
      ))}
    </div>
  )
}
