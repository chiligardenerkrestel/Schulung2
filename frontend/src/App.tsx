import { Route, Routes } from "react-router-dom"
import { AppShell } from "@/components/app-shell"
import { RaeumeFindenPage } from "@/pages/raeume-finden"
import { RaumDetailsPage } from "@/pages/raum-details"
import { BuchungBestaetigungPage } from "@/pages/buchung-bestaetigung"
import { MeineBuchungenPage } from "@/pages/meine-buchungen"
import { SammelbuchungPage } from "@/pages/sammelbuchung"
import { SammelbuchungBestaetigungPage } from "@/pages/sammelbuchung-bestaetigung"

function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<RaeumeFindenPage />} />
        <Route path="/raum/:raumId" element={<RaumDetailsPage />} />
        <Route path="/buchung/:buchungId" element={<BuchungBestaetigungPage />} />
        <Route path="/sammelbuchung" element={<SammelbuchungPage />} />
        <Route path="/sammelbuchung/:gruppeId" element={<SammelbuchungBestaetigungPage />} />
        <Route path="/buchungen" element={<MeineBuchungenPage />} />
      </Route>
    </Routes>
  )
}

export default App
