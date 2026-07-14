import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import "./index.css"
import App from "./App"
import { StandortProvider } from "@/lib/standort-context"
import { BuchungenProvider } from "@/lib/buchungen-context"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <StandortProvider>
        <BuchungenProvider>
          <App />
        </BuchungenProvider>
      </StandortProvider>
    </BrowserRouter>
  </StrictMode>,
)
