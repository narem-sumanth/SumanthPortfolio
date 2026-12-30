import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      "no-console": ["warn", { allow: ["warn", "error", "info"] }],
      // Each feature's public surface is its index.ts barrel — reaching into
      // components/ or lib/ from outside the feature bypasses that boundary.
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/features/*/components", "@/features/*/components/**", "@/features/*/lib", "@/features/*/lib/**"],
              message: 'Import from the feature\'s barrel (e.g. "@/features/chat") instead of its internals.',
            },
          ],
        },
      ],
    },
  },
  { files: ["scripts/**"], rules: { "no-console": "off" } },
  globalIgnores([".next/**", "out/**", "build/**", "coverage/**", "next-env.d.ts", ".agents/**"]),
]);
