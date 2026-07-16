import { useRef, useState } from "react"
import { CalendarCheck, DoorOpen, Search } from "lucide-react"
import { Link, Outlet, useLocation } from "react-router-dom"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarSeparator,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { StandortSwitcher } from "@/components/standort-switcher"
import { ModeToggle } from "@/components/mode-toggle"
import { EasterEgg } from "@/components/easter-egg"
import { SnakeGame } from "@/components/snake-game"
import { useStandort } from "@/lib/standort-context"

const navigation = [
  { titel: "Räume finden", pfad: "/", icon: Search },
  { titel: "Meine Buchungen", pfad: "/buchungen", icon: CalendarCheck },
]

export function AppShell() {
  const { aktiverStandort } = useStandort()
  const { pathname } = useLocation()

  // Easter Egg: 3 schnelle Klicks auf "Calvin".
  const [eggAktiv, setEggAktiv] = useState(false)
  const klicksRef = useRef(0)
  const resetTimerRef = useRef<number>(0)

  const handleCalvinKlick = () => {
    klicksRef.current += 1
    window.clearTimeout(resetTimerRef.current)
    if (klicksRef.current >= 3) {
      klicksRef.current = 0
      setEggAktiv(true)
      return
    }
    // Zähler zurücksetzen, wenn die Klicks zu langsam kommen.
    resetTimerRef.current = window.setTimeout(() => {
      klicksRef.current = 0
    }, 1500)
  }

  // Snake-Spiel: 3 schnelle Klicks auf "INNOQ Raumbuchung".
  const [snakeAktiv, setSnakeAktiv] = useState(false)
  const snakeKlicksRef = useRef(0)
  const snakeResetRef = useRef<number>(0)

  const handleFooterKlick = () => {
    snakeKlicksRef.current += 1
    window.clearTimeout(snakeResetRef.current)
    if (snakeKlicksRef.current >= 3) {
      snakeKlicksRef.current = 0
      setSnakeAktiv(true)
      return
    }
    snakeResetRef.current = window.setTimeout(() => {
      snakeKlicksRef.current = 0
    }, 1500)
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div
            onClick={handleCalvinKlick}
            className="group/logo flex cursor-pointer items-center gap-2 px-2 py-1 select-none"
            title="Calvin"
          >
            <span className="bg-brand-gradient flex size-8 items-center justify-center rounded-lg text-white shadow-sm shadow-primary/30 transition-transform duration-300 group-hover/logo:scale-110 group-hover/logo:rotate-6">
              <DoorOpen className="animate-float size-4.5" />
            </span>
            <span className="bg-brand-gradient animate-shimmer bg-clip-text text-lg font-bold tracking-tight text-transparent">
              Calvin
            </span>
          </div>
          <SidebarSeparator />
          <StandortSwitcher />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Navigation</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {navigation.map((eintrag) => (
                  <SidebarMenuItem key={eintrag.pfad}>
                    <SidebarMenuButton
                      isActive={pathname === eintrag.pfad}
                      render={<Link to={eintrag.pfad} />}
                    >
                      <eintrag.icon className="size-4 transition-transform duration-300 group-hover/menu-button:scale-125 group-hover/menu-button:-rotate-12" />
                      <span className="transition-transform duration-300 group-hover/menu-button:translate-x-0.5">
                        {eintrag.titel}
                      </span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <span
            onClick={handleFooterKlick}
            className="cursor-pointer select-none px-2 text-xs text-muted-foreground"
          >
            INNOQ Raumbuchung
          </span>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-14 items-center gap-3 border-b bg-background/70 px-4 backdrop-blur-md">
          <SidebarTrigger />
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <span>Standort:</span>
            <span className="rounded-full bg-accent px-2.5 py-0.5 font-medium text-accent-foreground">
              {aktiverStandort?.name ?? "…"}
            </span>
          </div>
          <div className="ml-auto">
            <ModeToggle />
          </div>
        </header>
        <main className="flex-1 bg-gradient-to-b from-accent/30 via-background to-background p-6">
          <Outlet />
        </main>
      </SidebarInset>
      {eggAktiv && <EasterEgg onEnde={() => setEggAktiv(false)} />}
      {snakeAktiv && <SnakeGame onEnde={() => setSnakeAktiv(false)} />}
    </SidebarProvider>
  )
}
