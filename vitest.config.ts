import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    environmentMatchGlobs: [["tests/server/**", "node"]],
    setupFiles: ["./tests/setup.ts"],
  },
  resolve: {
    alias: {
      // Next resolves this itself at build time; outside Next it needs a no-op stand-in.
      "server-only": path.resolve(__dirname, "node_modules/next/dist/compiled/server-only/empty.js"),
      "@": path.resolve(__dirname, "."),
    },
  },
});
