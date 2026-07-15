import { createContext, useContext, useEffect, useState, type ReactNode } from "react"

export type Theme = "light" | "dark" | "system"

// ACHTUNG: muss mit dem Key im Inline-Skript in index.html übereinstimmen
// (das Skript kann diese Konstante nicht importieren).
const STORAGE_KEY = "calvin-theme"

const DARK_QUERY = "(prefers-color-scheme: dark)"

interface ThemeContextValue {
  /** Vom Nutzer gewählte Einstellung (inkl. "system"). */
  theme: Theme
  setTheme: (theme: Theme) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

function systemBevorzugtDunkel(): boolean {
  return window.matchMedia(DARK_QUERY).matches
}

/** Setzt/entfernt die `.dark`-Klasse auf <html> anhand der Einstellung. */
function anwenden(theme: Theme): void {
  const dunkel = theme === "dark" || (theme === "system" && systemBevorzugtDunkel())
  document.documentElement.classList.toggle("dark", dunkel)
}

function initialesTheme(): Theme {
  try {
    const gespeichert = localStorage.getItem(STORAGE_KEY)
    if (gespeichert === "light" || gespeichert === "dark" || gespeichert === "system") {
      return gespeichert
    }
  } catch {
    // localStorage nicht verfügbar (Safari Private Mode, blockierter Storage, SecurityError)
  }
  return "system" // System-Präferenz als Default
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(initialesTheme)

  useEffect(() => {
    anwenden(theme)
  }, [theme])

  // Bei "system" live auf Änderungen der OS-Präferenz reagieren.
  useEffect(() => {
    if (theme !== "system") return
    const mql = window.matchMedia(DARK_QUERY)
    const handler = () => anwenden("system")
    mql.addEventListener("change", handler)
    return () => mql.removeEventListener("change", handler)
  }, [theme])

  const setTheme = (neu: Theme) => {
    try {
      localStorage.setItem(STORAGE_KEY, neu)
    } catch {
      // Storage nicht verfügbar/voll (Private Mode, QuotaExceeded) → Theme gilt wenigstens für die Session
    }
    setThemeState(neu)
  }

  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) {
    throw new Error("useTheme muss innerhalb von ThemeProvider genutzt werden")
  }
  return ctx
}
