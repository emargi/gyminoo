import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Vite 8 minifies CSS with Lightning CSS by default, and it was
  // collapsing `backdrop-filter` down to the -webkit- alias alone.
  // Blink does not accept that alias, so every glass surface silently
  // lost its blur. esbuild keeps both declarations.
  build: {
    cssMinify: "esbuild",
  },
});
