import { Route, Routes } from "react-router-dom"
import { AppShell } from "@/components/app-shell"
import { RaeumeFindenPage } from "@/pages/raeume-finden"
import { MeineBuchungenPage } from "@/pages/meine-buchungen"

function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<RaeumeFindenPage />} />
        <Route path="/buchungen" element={<MeineBuchungenPage />} />
      </Route>
    </Routes>
  )
}

export default App
