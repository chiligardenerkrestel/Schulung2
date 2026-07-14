import { ArrowLeft, MapPin, Users } from "lucide-react"
import { Link, useParams } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import { RAEUME } from "@/lib/mock-data"

// CLVN-006 — Raumdetails einsehen (von der Raumübersicht aus erreichbar).
export function RaumDetailsPage() {
  const { raumId } = useParams()
  const raum = RAEUME.find((r) => r.id === raumId)

  if (!raum) {
    return (
      <div className="space-y-4">
        <p className="text-muted-foreground">Raum nicht gefunden.</p>
        <Button render={<Link to="/" />} variant="outline">
          <ArrowLeft className="size-4" />
          Zur Raumübersicht
        </Button>
      </div>
    )
  }

  const verfuegbar = raum.status === "verfuegbar"

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        to="/"
        className="flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Zur Raumübersicht
      </Link>

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-2xl">{raum.name}</CardTitle>
            <Badge variant="outline" className="gap-1.5">
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  verfuegbar ? "bg-emerald-500" : "bg-rose-500",
                )}
              />
              {verfuegbar ? "Verfügbar" : "Belegt"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-wrap gap-6 text-sm">
            <div className="flex items-center gap-2">
              <Users className="size-4 text-muted-foreground" />
              <span>
                <span className="font-medium">{raum.kapazitaet}</span> Personen
              </span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="size-4 text-muted-foreground" />
              <span>
                {raum.etage} · Raum {raum.raumnummer}
              </span>
            </div>
          </div>

          <Separator />

          <div className="space-y-2">
            <h2 className="text-sm font-medium">Ausstattung</h2>
            <div className="flex flex-wrap gap-1.5">
              {raum.ausstattung.map((merkmal) => (
                <Badge key={merkmal} variant="secondary">
                  {merkmal}
                </Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
