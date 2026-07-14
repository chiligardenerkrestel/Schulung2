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
  const { aktiverStandort, standorte, standortWaehlen } = useStandort()

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                size="lg"
                className="data-[popup-open]:bg-sidebar-accent"
              />
            }
          >
            <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <MapPin className="size-4" />
            </div>
            <div className="flex flex-col gap-0.5 leading-none">
              <span className="text-xs text-muted-foreground">Standort</span>
              <span className="font-semibold">{aktiverStandort.name}</span>
            </div>
            <ChevronsUpDown className="ml-auto size-4 opacity-60" />
          </DropdownMenuTrigger>
          <DropdownMenuContent className="min-w-56" align="start">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Standort wählen</DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuRadioGroup
              value={aktiverStandort.id}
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
