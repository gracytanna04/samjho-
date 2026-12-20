import { defineConfig } from "vitest/config";
import path from "node:path";
export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "../../src"),
      // The AI module is server-only inside Next.js; this script is a server-side Node run.
      "server-only": path.resolve(import.meta.dirname, "empty.mjs"),
    },
  },
  test: { include: ["scripts/eval/**/*.compare.ts"], testTimeout: 30 * 60_000 },
});
