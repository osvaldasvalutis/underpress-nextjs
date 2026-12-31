#!/usr/bin/env node
/**
 * Reports the components and hooks React Compiler can't compile: they get no
 * memoization at all. `compilerCheck` in package.json configures it: `jsDir`,
 * and `expected`, the accepted bailouts (`<file>: <reason>`, as printed).
 */

import fs from "node:fs"
import path from "node:path"
import process from "node:process"
import { createRequire } from "node:module"

const PROJECT_ROOT = process.cwd()
const projectRequire = createRequire(path.join(PROJECT_ROOT, "package.json"))

let babel
let compilerPlugin
try {
  babel = projectRequire("@babel/core")
  compilerPlugin = projectRequire.resolve("babel-plugin-react-compiler")
} catch {
  console.error(
    "check-react-compiler: @babel/core and babel-plugin-react-compiler must be installed in this project."
  )
  process.exit(1)
}

const projectPkg = JSON.parse(
  fs.readFileSync(path.join(PROJECT_ROOT, "package.json"), "utf8")
)
const config = projectPkg.compilerCheck || {}
const SRC = path.resolve(PROJECT_ROOT, config.jsDir || "src")
const EXPECTED = config.expected || []

const walk = (dir, files = []) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(file, files)
    else if (file.endsWith(".js") || file.endsWith(".jsx")) files.push(file)
  }
  return files
}

const bailouts = new Map() // `<file>: <reason>` -> line

for (const file of walk(SRC)) {
  const relative = path.relative(SRC, file)

  babel.transformSync(fs.readFileSync(file, "utf8"), {
    filename: file,
    babelrc: false,
    configFile: false,
    parserOpts: { plugins: ["jsx"] },
    plugins: [
      [
        compilerPlugin,
        {
          panicThreshold: "none",
          logger: {
            logEvent(_filename, event) {
              if (event.kind !== "CompileError") return

              const { detail } = event
              const reason = (detail.reason || detail.description || "")
                .replace(/^\([^)]*\)\s*/, "")
                .trim()
              const line = (detail.loc || detail.primaryLocation)?.start?.line

              bailouts.set(`${relative}: ${reason}`, line)
            },
          },
        },
      ],
    ],
  })
}

const unexpected = [...bailouts].filter(([key]) => !EXPECTED.includes(key))

if (!bailouts.size) console.log("React Compiler: everything compiles")

for (const [key, line] of bailouts)
  console.log(
    `${EXPECTED.includes(key) ? "known  " : "BAILOUT"} ${key}${line ? ` (line ${line})` : ""}`
  )

if (unexpected.length) {
  console.log(
    `\n${unexpected.length} function(s) are not compiled, so they aren't memoized.`
  )
  process.exit(1)
}
