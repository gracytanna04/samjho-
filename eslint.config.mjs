import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Server-only boundary: browser code must never import server modules
  // (they read the Sarvam key). Also checked by src/server/boundary.test.ts.
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/server/**", "src/app/api/**"],
    rules: {
      "no-restricted-imports": ["error", {
        patterns: [{ group: ["@/server/*", "**/server/*"], message: "Server-only code (holds API keys). Call an /api route instead." }],
      }],
      "no-restricted-syntax": ["error", {
        selector: "MemberExpression[object.object.name='process'][object.property.name='env'][property.name=/SARVAM|ANTHROPIC|API_KEY/]",
        message: "API keys are read only in src/server/config.ts.",
      }],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    ".next-strict/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
