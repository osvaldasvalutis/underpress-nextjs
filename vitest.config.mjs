import path from "node:path"
import { fileURLToPath } from "node:url"
import { defineConfig } from "vitest/config"

const ROOT = path.dirname(fileURLToPath(import.meta.url))

// the icons are imported as components, which svgr does at build time: here
// each one is an empty svg
const svgComponentPlugin = {
  name: "svg-component",
  enforce: "pre",
  load: (id) =>
    id.endsWith(".svg")
      ? `import { createElement } from "react"
export default (props) => createElement("svg", props)`
      : null,
}

export default defineConfig({
  plugins: [svgComponentPlugin],
  resolve: {
    alias: {
      "@": ROOT,
      // Next.js brings it, and throws from it outside of server code
      "server-only": path.join(
        ROOT,
        "node_modules/next/dist/compiled/server-only/empty.js"
      ),
    },
  },
  // the components are JSX in .js files
  oxc: {
    lang: "jsx",
    include: /\/app\/.*\.js$/,
    exclude: [],
    jsx: { runtime: "automatic" },
  },
  test: {
    include: ["{app,collections,postcss}/**/*.test.js"],
    // a component test asks for a DOM with `// @vitest-environment jsdom`
    environment: "node",
    // a test stubs `fetch` or an env var (`vi.stubGlobal`, `vi.stubEnv`),
    // undone after each one
    unstubGlobals: true,
    unstubEnvs: true,
  },
})
