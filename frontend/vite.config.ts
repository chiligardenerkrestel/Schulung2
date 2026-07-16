import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: "0.0.0.0",
    // Erlaubt den Zugriff über weitergeleitete Domains (z.B. GitHub Codespaces).
    allowedHosts: [".app.github.dev"],
    // Leitet API-Aufrufe im Dev-Betrieb an den Booking Service weiter (kein CORS nötig).
    proxy: {
      "/api": {
        target: "http://localhost:8000",
        changeOrigin: true,
        rewrite: (pfad) => pfad.replace(/^\/api/, ""),
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
})
