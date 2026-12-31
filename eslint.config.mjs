import { defineConfig, globalIgnores } from "eslint/config"
import nextVitals from "eslint-config-next/core-web-vitals"
import unusedImports from "eslint-plugin-unused-imports"
import importX from "eslint-plugin-import-x"
import prettier from "eslint-config-prettier/flat"

import underpress from "./scripts/eslint-exports.mjs"

const eslintConfig = defineConfig([
  ...nextVitals,
  prettier,
  {
    plugins: {
      "unused-imports": unusedImports,
      "import-x": importX,
    },
    rules: {
      quotes: ["error", "double", { avoidEscape: true }],
      // AGENTS.md: a boolean prop is always given its value, `sticky={true}`
      "react/jsx-boolean-value": ["error", "always"],
      "no-undef": "error",
      "prefer-const": "warn",
      "unused-imports/no-unused-imports": "error",
      "unused-imports/no-unused-vars": "warn",
      // the packages first, then a blank line, then the project's own imports
      // (`@/…` and relative ones) with the CSS modules last;
      // `newlines-between: always` also forbids a blank line inside a group
      "import-x/order": [
        "error",
        {
          groups: [
            ["builtin", "external"],
            ["internal", "parent", "sibling", "index", "unknown"],
          ],
          pathGroups: [
            { pattern: "@/**", group: "internal" },
            {
              pattern: "*.module.css",
              patternOptions: { matchBase: true },
              group: "index",
              position: "after",
            },
          ],
          distinctGroup: false,
          "newlines-between": "always",
        },
      ],
    },
  },
  // what JS files export (AGENTS.md “JavaScript guidelines”); the files and
  // exports Next.js reads itself are left out (`next: true`)
  {
    files: ["app/**/*.js"],
    ignores: ["app/(payload)/**"],
    plugins: { underpress },
    rules: {
      "underpress/export-name": ["error", { next: true }],
      "underpress/no-unused-export": [
        "error",
        { next: true, aliases: { "@/": "." } },
      ],
    },
  },
  globalIgnores([
    ".next/**",
    "node_modules/**",
    "public/maplibre/**",
    "migrations/**",
    "app/(payload)/admin/import-map.js",
  ]),
])

export default eslintConfig
