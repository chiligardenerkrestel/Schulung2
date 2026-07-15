import { ChevronsUpDown, MapPin } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { useStandort } from "@/lib/standort-context"

/**
 * Standort-Umschalter (CLVN-002).
 * Zeigt den aktiven Standort dauerhaft an und erlaubt jederzeit den Wechsel
 * zwischen genau einem der acht INNOQ-Standorte.
 */
export function StandortSwitcher() {
  const { aktiveId, aktiverStandort, standorte, standortWaehlen } = useStandort()

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                size="lg"
                className="group/standort data-[popup-open]:bg-sidebar-accent"
              />
            }
          >
            <div className="bg-brand-gradient flex aspect-square size-8 items-center justify-center rounded-lg text-white shadow-sm shadow-primary/30 transition-transform duration-300 group-hover/standort:scale-110">
              <MapPin className="size-4 group-hover/standort:animate-[pin-drop_0.5s_ease-out]" />
            </div>
            <div className="flex flex-col gap-0.5 leading-none">
              <span className="text-xs text-muted-foreground">Standort</span>
              <span className="font-semibold">{aktiverStandort?.name ?? "Lädt…"}</span>
            </div>
            <ChevronsUpDown className="ml-auto size-4 opacity-60" />
          </DropdownMenuTrigger>
          <DropdownMenuContent className="min-w-56" align="start">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Standort wählen</DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuRadioGroup
              value={aktiveId}
              onValueChange={standortWaehlen}
            >
              {standorte.map((standort) => (
                <DropdownMenuRadioItem
                  key={standort.id}
                  value={standort.id}
                  closeOnClick
                  className="gap-2"
                >
                  <span>{standort.name}</span>
                  <span className="ml-auto text-xs text-muted-foreground">
                    {standort.land === "Schweiz" ? "CH" : "DE"}
                  </span>
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
