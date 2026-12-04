import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Rule 12 & 14: Never ship source maps to production; proxy /api to the Gateway in dev
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    sourcemap: false,
    outDir: "dist",
  },
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:8080",
        changeOrigin: true,
      },
    },
  },
});
