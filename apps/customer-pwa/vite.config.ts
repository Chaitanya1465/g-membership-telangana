import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [react(), VitePWA({ registerType: "autoUpdate", manifest: { name: "FitPass Telangana", short_name: "FitPass", theme_color: "#0f766e" } })],
  server: { host: true, allowedHosts: true, strictPort: false }
});
