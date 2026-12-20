import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

// Relative base so the built site works from any static-hosting subpath
// (e.g. GitHub Pages project sites) as well as a domain root.
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
});
