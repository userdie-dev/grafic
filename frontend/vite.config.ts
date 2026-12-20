import { fileURLToPath, URL } from "node:url";

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
import pkg from "./package.json" with { type: "json" };

// https://vite.dev/config/
export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __BUILD_ID__: JSON.stringify(process.env.BUILD_ID ?? "dev"),
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      injectRegister: false,
      devOptions: { enabled: true },
      manifest: {
        id: "./",
        name: "График смен",
        short_name: "График смен",
        lang: "ru",
        start_url: "./",
        display: "standalone",
        theme_color: "#18181b",
        background_color: "#18181b",
        icons: [
          { src: "app-icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "app-icon.png", sizes: "512x512", type: "image/png" },
        ],
      },
      workbox: {
        clientsClaim: true,
        globPatterns: ["**/*.{js,css,html,png,svg,woff2}"],
      },
    }),
  ],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            // Keep the holiday and timezone data below Workbox's per-file precache limit.
            { name: "holidays", test: /[\\/]node_modules[\\/](?:date-holidays(?:-parser)?|moment(?:-timezone)?)[\\/]/ },
          ],
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
