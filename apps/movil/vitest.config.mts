import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: { environment: "node", include: ["pruebas/**/*.test.ts"] },
  resolve: {
    alias: {
      "@mapa": fileURLToPath(new URL("../../lib/movil/mapa.ts", import.meta.url)),
      "@yema/logica": fileURLToPath(new URL("../../lib/aprende/logica.ts", import.meta.url)),
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
