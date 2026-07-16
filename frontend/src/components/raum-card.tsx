import { ArrowRight, Check, Plus, Users } from "lucide-react"
import { Link } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { useAuswahl } from "@/lib/auswahl-context"
import type { Raum } from "@/lib/types"

function VerfuegbarkeitsBadge({ status }: { status: Raum["status"] }) {
  const verfuegbar = status === "verfuegbar"
  return (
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
            ? "animate-pulse-dot bg-emerald-500 text-emerald-500/40"
            : "bg-rose-500 shadow-[0_0_0_3px] shadow-rose-500/20",
        )}
      />
      {verfuegbar ? "Verfügbar" : "Belegt"}
    </Badge>
  )
}

export function RaumCard({ raum, index = 0 }: { raum: Raum; index?: number }) {
  const verfuegbar = raum.status === "verfuegbar"
  const { istAusgewaehlt, umschalten } = useAuswahl()
  const ausgewaehlt = istAusgewaehlt(raum.id)
  return (
    <Card
      style={{ animationDelay: `${index * 70}ms` }}
      className={cn(
        "group animate-fade-in-up relative flex flex-col overflow-hidden",
        "transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10",
      )}
    >
      {/* Farbiger Statusstreifen am oberen Rand */}
      <span
        className={cn(
          "absolute inset-x-0 top-0 h-1",
          verfuegbar
            ? "bg-gradient-to-r from-emerald-400 to-teal-500"
            : "bg-gradient-to-r from-rose-400 to-orange-400",
        )}
      />
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-lg transition-colors group-hover:text-primary">
            {raum.name}
          </CardTitle>
          <VerfuegbarkeitsBadge status={raum.status} />
        </div>
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Users className="size-4 text-primary/70 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-110" />
            {raum.kapazitaet} Personen
          </span>
          <span>·</span>
          <span>{raum.etage}</span>
        </div>
      </CardHeader>
      <CardContent className="flex-1">
        <div className="flex flex-wrap gap-1.5">
          {raum.ausstattung.map((merkmal, i) => (
            <Badge
              key={merkmal}
              variant="secondary"
              style={{ animationDelay: `${index * 70 + 150 + i * 60}ms` }}
              className="animate-badge-pop cursor-default transition-transform hover:-translate-y-0.5 hover:scale-105 hover:bg-primary hover:text-primary-foreground"
            >
              {merkmal}
            </Badge>
          ))}
        </div>
      </CardContent>
      <CardFooter className="justify-between gap-2">
        <Link
          to={`/raum/${raum.id}`}
          className="flex items-center gap-1 text-sm font-medium text-primary"
        >
          Details ansehen
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </Link>
        {/* CLVN-028: Raum zur standortübergreifenden Sammelbuchung hinzufügen. */}
        <Button
          variant={ausgewaehlt ? "default" : "outline"}
          size="sm"
          onClick={() => umschalten(raum)}
          aria-pressed={ausgewaehlt}
          className="transition-transform active:scale-95"
        >
          {ausgewaehlt ? <Check className="size-4" /> : <Plus className="size-4" />}
          {ausgewaehlt ? "Ausgewählt" : "Sammelbuchung"}
        </Button>
      </CardFooter>
    </Card>
  )
}
