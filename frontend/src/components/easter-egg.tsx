import { useEffect } from "react"

const EMOJIS = ["🐯", "📅", "🎉", "✨", "🚀", "🏢", "☕"]
const ANZAHL = 40

/**
 * Verstecktes Easter Egg (3× Klick auf "Calvin"): kurzer Emoji-Regen mit
 * augenzwinkerndem Gruß. Rein dekorativ, blockiert keine Interaktion.
 */
export function EasterEgg({ onEnde }: { onEnde: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(onEnde, 4500)
    return () => window.clearTimeout(timer)
  }, [onEnde])

  const stuecke = Array.from({ length: ANZAHL }, (_, i) => ({
    id: i,
    emoji: EMOJIS[Math.floor(Math.random() * EMOJIS.length)],
    links: Math.random() * 100,
    dauer: 2.5 + Math.random() * 2,
    verzoegerung: Math.random() * 1.5,
    groesse: 1.2 + Math.random() * 1.8,
  }))

  return (
    <div className="pointer-events-none fixed inset-0 z-[100] overflow-hidden">
      {stuecke.map((s) => (
        <span
          key={s.id}
          className="absolute top-0 animate-[calvin-fall_linear_forwards]"
          style={{
            left: `${s.links}%`,
            fontSize: `${s.groesse}rem`,
            animationDuration: `${s.dauer}s`,
            animationDelay: `${s.verzoegerung}s`,
          }}
        >
          {s.emoji}
        </span>
      ))}

      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-card/90 px-6 py-4 text-center shadow-lg ring-1 ring-border backdrop-blur animate-[calvin-pop_0.4s_ease-out]">
        <p className="text-2xl">🐯</p>
        <p className="mt-1 font-semibold">Hobbes lässt grüßen!</p>
        <p className="text-sm text-muted-foreground">
          Du hast das Calvin-Geheimnis gefunden.
        </p>
      </div>
    </div>
  )
}
