import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

export default defineConfig(({ mode }) => ({
  build: {
    outDir: fileURLToPath(new URL("../custom_components/cinetrack/frontend", import.meta.url)),
    emptyOutDir: mode !== "cards",
    lib: {
      entry: fileURLToPath(new URL(
        mode === "cards" ? "./src/cinetrack-cards.ts" : "./src/cinetrack-panel.ts",
        import.meta.url,
      )),
      formats: ["es"],
      fileName: () => mode === "cards" ? "cinetrack-cards.js" : "cinetrack-panel.js",
    },
  },
}));
