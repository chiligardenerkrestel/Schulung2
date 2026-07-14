import { ArrowRight, Users } from "lucide-react"
import { Link } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { cn } from "@/lib/utils"
import type { Raum } from "@/lib/mock-data"

function VerfuegbarkeitsBadge({ status }: { status: Raum["status"] }) {
  const verfuegbar = status === "verfuegbar"
  return (
    <Badge variant="outline" className="gap-1.5">
      <span
        className={cn(
          "size-1.5 rounded-full",
          verfuegbar ? "bg-emerald-500" : "bg-rose-500",
        )}
      />
      {verfuegbar ? "Verfügbar" : "Belegt"}
    </Badge>
  )
}

export function RaumCard({ raum }: { raum: Raum }) {
  return (
    <Card className="flex flex-col transition-shadow hover:shadow-md">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-lg">{raum.name}</CardTitle>
          <VerfuegbarkeitsBadge status={raum.status} />
        </div>
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Users className="size-4" />
            {raum.kapazitaet} Personen
          </span>
          <span>·</span>
          <span>{raum.etage}</span>
        </div>
      </CardHeader>
      <CardContent className="flex-1">
        <div className="flex flex-wrap gap-1.5">
          {raum.ausstattung.map((merkmal) => (
            <Badge key={merkmal} variant="secondary">
              {merkmal}
            </Badge>
          ))}
        </div>
      </CardContent>
      <CardFooter>
        <Link
          to={`/raum/${raum.id}`}
          className="flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          Details ansehen
          <ArrowRight className="size-4" />
        </Link>
      </CardFooter>
    </Card>
  )
}
