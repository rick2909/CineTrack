import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

export default defineConfig({
  build: {
    outDir: fileURLToPath(new URL("../custom_components/cinetrack/frontend", import.meta.url)),
    emptyOutDir: true,
    lib: {
      entry: fileURLToPath(new URL("./src/cinetrack-panel.ts", import.meta.url)),
      formats: ["es"],
      fileName: () => "cinetrack-panel.js",
    },
  },
});
