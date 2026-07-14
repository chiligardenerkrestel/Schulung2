import { useRef, useState } from "react"
import { CalendarCheck, Search } from "lucide-react"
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
import { EasterEgg } from "@/components/easter-egg"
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

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="px-2 py-1">
            <span
              onClick={handleCalvinKlick}
              className="cursor-pointer text-lg font-semibold tracking-tight select-none"
              title="Calvin"
            >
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
                      <eintrag.icon className="size-4" />
                      <span>{eintrag.titel}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <span className="px-2 text-xs text-muted-foreground">
            INNOQ Raumbuchung
          </span>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-14 items-center gap-3 border-b px-4">
          <SidebarTrigger />
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <span>Standort:</span>
            <span className="font-medium text-foreground">
              {aktiverStandort.name}
            </span>
          </div>
        </header>
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </SidebarInset>
      {eggAktiv && <EasterEgg onEnde={() => setEggAktiv(false)} />}
    </SidebarProvider>
  )
}
