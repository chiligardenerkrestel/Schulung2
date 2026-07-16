import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import "./index.css"
import App from "./App"
import { ThemeProvider } from "@/lib/theme"
import { StandortProvider } from "@/lib/standort-context"
import { AuswahlProvider } from "@/lib/auswahl-context"

const queryClient = new QueryClient()

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <StandortProvider>
            <AuswahlProvider>
              <App />
            </AuswahlProvider>
          </StandortProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </ThemeProvider>
  </StrictMode>,
)
