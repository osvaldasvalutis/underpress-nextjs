import fs from "node:fs"
import path from "node:path"
import * as espree from "espree"

// Enforces what JavaScript files export (see “JavaScript guidelines” in
// AGENTS.md), in this project:
//
// - `underpress/export-name`: every named export contains the file's name,
//   or its singular, ignoring case, the extension, dashes, underscores and
//   dots (an `index.js` is named after its folder, a `.browser.js` after
//   the file it's the browser's version of). Names given in `allow`
//   (e.g. the `__`/`_n` translation functions) are exempt.
//
// With `next: true`, both rules leave out the files Next.js loads itself
// (`app/**/page.js`, `layout.js`, `route.js`, …, and `proxy.js`,
// `middleware.js`, `instrumentation.js` at the root), and the names Next.js
// reads (`metadata`, `generateMetadata`, `generateStaticParams`, `GET`, …)
// are exempt from `export-name` (e.g. a page that a site re-exports).
//
//     utils/custom-properties.js → getCssCustomProperties
//     pages/site/regions-page.js → RegionsPage
//     components/tabs/index.js → Tabs, Tab
//
// - `underpress/no-unused-export`: everything a file exports (default ones
//   included) is imported by another file: by `import`, `export … from`,
//   `import()` or `require()`, or by a relative path string to the file
//   (e.g. a config loading a plugin by path). Files that aren't JavaScript
//   but load it by path (e.g. `.stylelintrc`) are given in `alsoScan`.
//   A package (map-utils) gives the projects importing it by its name in
//   `consumers`: their files are searched too, and `<package>/<path>` and
//   `node_modules/<package>/<path>` resolve through its package.json
//   `exports`, and `#<name>` through its `imports` (every condition's file).
//   When a consumer isn't there (CI checks out the package alone)
//   the rule reports nothing, as it can't tell what's unused. Path aliases
//   of the project (e.g. Next.js' `@/*`) are given in `aliases`, as
//   `{ "@/": "." }` (relative to root). Files whose
//   name starts with `_` are parked code, kept while nothing imports them.

const meta = {
  url: "AGENTS.md#javascript-guidelines",
}

const EXTENSIONS = [".js", ".mjs", ".cjs"]
const SKIPPED_DIRS = new Set([
  "node_modules",
  "dist",
  "build",
  "out",
  ".next",
  ".git",
])
// ms the index of imports is reused for (editors lint on every change)
const INDEX_TTL = 1000

// the files of the App Router that Next.js loads, by their name
const NEXT_APP_FILES = new Set([
  "page",
  "layout",
  "template",
  "loading",
  "error",
  "global-error",
  "global-not-found",
  "not-found",
  "forbidden",
  "unauthorized",
  "default",
  "route",
  "sitemap",
  "robots",
  "manifest",
  "icon",
  "apple-icon",
  "opengraph-image",
  "twitter-image",
])
const NEXT_ROOT_FILES = new Set([
  "proxy",
  "middleware",
  "instrumentation",
  "instrumentation-client",
])
// the exports Next.js reads from those files
const NEXT_EXPORT_NAMES = new Set([
  "metadata",
  "generateMetadata",
  "viewport",
  "generateViewport",
  "generateStaticParams",
  "generateImageMetadata",
  "generateSitemaps",
  "revalidate",
  "dynamic",
  "dynamicParams",
  "fetchCache",
  "runtime",
  "preferredRegion",
  "maxDuration",
  "config",
  "size",
  "contentType",
  "alt",
  "GET",
  "HEAD",
  "POST",
  "PUT",
  "PATCH",
  "DELETE",
  "OPTIONS",
  "register",
  "onRequestError",
])

// whether Next.js loads the file itself (relative to the project's root)
const isNextFile = (filename, root) => {
  const relative = path.relative(root, filename).split(path.sep)
  const name = path.basename(filename, path.extname(filename))
  return relative.length == 1
    ? NEXT_ROOT_FILES.has(name)
    : relative.includes("app") && NEXT_APP_FILES.has(name)
}

// a file for another environment, chosen by a package.json condition
// (`decode-entities.browser.js` is `decode-entities.js` for the browser)
const CONDITION_SUFFIX = /\.(browser|server|node|react-server)$/

const fileKey = (filename) => {
  const extension = path.extname(filename)
  const base = path.basename(filename, extension).replace(CONDITION_SUFFIX, "")
  const name = base == "index" ? path.basename(path.dirname(filename)) : base
  return name.replace(/[-_.]/g, "").toLowerCase()
}

// the file's key and its singular (`tabs` → `tab`, `categories` → `category`)
const fileKeys = (filename) => {
  const key = fileKey(filename)
  if (key.endsWith("ies")) return [key, `${key.slice(0, -3)}y`]
  if (key.endsWith("s") && !key.endsWith("ss")) return [key, key.slice(0, -1)]
  return [key]
}

const exportedName = (node) =>
  node.type == "Identifier" ? node.name : String(node.value)

// the names a declaration (`export const a = 1, { b } = c`) exports
const declaredNames = (declaration) => {
  if (!declaration) return []
  if (declaration.id) return [declaration.id]

  const ids = []
  const collect = (pattern) => {
    if (!pattern) return
    if (pattern.type == "Identifier") ids.push(pattern)
    else if (pattern.type == "ObjectPattern")
      pattern.properties.forEach((p) =>
        collect(p.type == "RestElement" ? p.argument : p.value)
      )
    else if (pattern.type == "ArrayPattern") pattern.elements.forEach(collect)
    else if (pattern.type == "RestElement") collect(pattern.argument)
    else if (pattern.type == "AssignmentPattern") collect(pattern.left)
  }
  declaration.declarations?.forEach((d) => collect(d.id))
  return ids
}

// the named exports of a module, as [name, node to report on]
function namedExports(program) {
  const exports = []

  for (const node of program.body) {
    if (node.type != "ExportNamedDeclaration") continue

    declaredNames(node.declaration).forEach((id) => exports.push([id.name, id]))
    node.specifiers.forEach((specifier) => {
      const name = exportedName(specifier.exported)
      if (name != "default") exports.push([name, specifier.exported])
    })
  }

  return exports
}

// `module.exports = …`, `module.exports.name = …` and `exports.name = …`
function commonJsExports(program) {
  const exports = []

  const visit = (node) => {
    if (!node || typeof node.type != "string") return

    if (
      node.type == "AssignmentExpression" &&
      node.left.type == "MemberExpression"
    ) {
      const { object, property } = node.left
      const isModuleExports =
        object.type == "Identifier" &&
        object.name == "module" &&
        property.name == "exports"

      if (isModuleExports) exports.push(["default", node.left])
      else if (
        (object.type == "Identifier" && object.name == "exports") ||
        (object.type == "MemberExpression" &&
          object.object.name == "module" &&
          object.property.name == "exports")
      )
        exports.push([property.name, node.left])
    }

    for (const key of Object.keys(node)) {
      if (key == "parent") continue
      const value = node[key]
      if (Array.isArray(value)) value.forEach(visit)
      else if (value && typeof value.type == "string") visit(value)
    }
  }

  program.body.forEach(visit)
  return exports
}

const parse = (source) => {
  const options = {
    ecmaVersion: "latest",
    ecmaFeatures: { jsx: true },
    comment: false,
  }

  try {
    return espree.parse(source, { ...options, sourceType: "module" })
  } catch {
    try {
      return espree.parse(source, { ...options, sourceType: "commonjs" })
    } catch {
      return null
    }
  }
}

const listFiles = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (SKIPPED_DIRS.has(entry.name)) return []
    const file = path.join(dir, entry.name)
    if (entry.isDirectory()) return listFiles(file)
    return EXTENSIONS.includes(path.extname(entry.name)) ? [file] : []
  })

const isFile = (file) => {
  try {
    return fs.statSync(file).isFile()
  } catch {
    return false
  }
}

// the package of `root` ({ name, exports }) when it's imported by `consumers`
const readPackage = (root) => {
  try {
    const { name, exports, imports } = JSON.parse(
      fs.readFileSync(path.join(root, "package.json"), "utf8")
    )
    return { root, name, exports: exports || {}, imports: imports || {} }
  } catch {
    return null
  }
}

// `<package>/<subpath>` through the package.json `exports` (`./lib/*` → `./src/lib/*.js`)
const resolvePackageExport = (pkg, subpath) => {
  for (const [key, target] of Object.entries(pkg.exports)) {
    if (typeof target != "string") continue
    const [prefix, suffix = null] = key.split("*")
    let file = null
    if (suffix === null) {
      if (key == subpath) file = target
    } else if (
      subpath.startsWith(prefix) &&
      subpath.endsWith(suffix) &&
      subpath.length >= prefix.length + suffix.length
    )
      file = target.replace(
        "*",
        subpath.slice(prefix.length, subpath.length - suffix.length)
      )
    if (file && isFile(path.resolve(pkg.root, file)))
      return path.resolve(pkg.root, file)
  }
  return null
}

// the files a `#<name>` import of package.json resolves to, one per condition
const packageImportFiles = (pkg, specifier) => {
  const collect = (target) =>
    typeof target == "string"
      ? [path.resolve(pkg.root, target)]
      : Object.values(target || {}).flatMap(collect)
  return collect(pkg.imports[specifier]).filter(isFile)
}

const resolvePackageFile = (pkg, specifier) => {
  if (!pkg || typeof specifier != "string") return null
  if (specifier.startsWith("#")) return packageImportFiles(pkg, specifier)
  if (!pkg.byName) return null

  // a script run by path, e.g. `node node_modules/<package>/src/x.mjs`
  const inModules = specifier.split(`node_modules/${pkg.name}/`)[1]
  if (inModules) {
    const file = path.resolve(pkg.root, inModules)
    return isFile(file) ? file : null
  }

  if (specifier == pkg.name) return resolvePackageExport(pkg, ".")
  if (specifier.startsWith(`${pkg.name}/`))
    return resolvePackageExport(pkg, `.${specifier.slice(pkg.name.length)}`)
  return null
}

// `aliases` maps a prefix to an absolute directory (`{ "@/": "/app" }`)
const resolveFile = (from, specifier, pkg = null, aliases = null) => {
  if (typeof specifier != "string") return null

  const alias =
    aliases && Object.keys(aliases).find((a) => specifier.startsWith(a))
  const isRelative = /^\.\.?\//.test(specifier)
  if (!alias && !isRelative) return resolvePackageFile(pkg, specifier)

  const base = alias
    ? path.resolve(aliases[alias], specifier.slice(alias.length))
    : path.resolve(path.dirname(from), specifier)
  const candidates = [
    base,
    ...EXTENSIONS.map((extension) => base + extension),
    ...EXTENSIONS.map((extension) => path.join(base, `index${extension}`)),
  ]

  return candidates.find(isFile) || null
}

// The names imported from each file of the project (`*` for all of them),
// rebuilt at most every `INDEX_TTL` ms; null when a consumer is missing
const indexes = new Map()

function importIndex(root, alsoScan, consumers, aliases) {
  const key = JSON.stringify([root, alsoScan, consumers, aliases])
  const cached = indexes.get(key)
  if (cached && Date.now() - cached.builtAt < INDEX_TTL) return cached.imports

  const consumerRoots = consumers.map((dir) => path.resolve(root, dir))
  if (consumerRoots.some((dir) => !fs.existsSync(dir))) {
    indexes.set(key, { imports: null, builtAt: Date.now() })
    return null
  }
  // its package, for its `#` imports and, when it has consumers, its name
  const pkg = readPackage(root)
  if (pkg) pkg.byName = consumers.length > 0
  const rootAliases = Object.fromEntries(
    Object.entries(aliases).map(([prefix, dir]) => [
      prefix,
      path.resolve(root, dir),
    ])
  )

  const imports = new Map()
  // `file` is an array for a `#` import (a file per condition)
  const add = (file, name) =>
    [file].flat().forEach((f) => {
      if (!f) return
      if (!imports.has(f)) imports.set(f, new Set())
      imports.get(f).add(name)
    })

  for (const file of [root, ...consumerRoots].flatMap(listFiles)) {
    const ast = parse(fs.readFileSync(file, "utf8"))
    if (!ast) continue
    // the aliases are the project's own, not its consumers'
    const fileAliases = file.startsWith(root + path.sep) ? rootAliases : null

    const visit = (node) => {
      if (!node || typeof node.type != "string") return

      switch (node.type) {
        case "ImportDeclaration": {
          const target = resolveFile(file, node.source.value, pkg, fileAliases)
          if (!node.specifiers.length) add(target, "*") // side effects
          node.specifiers.forEach((specifier) => {
            if (specifier.type == "ImportDefaultSpecifier")
              add(target, "default")
            else if (specifier.type == "ImportNamespaceSpecifier")
              add(target, "*")
            else add(target, exportedName(specifier.imported))
          })
          return // its source isn't a path string to count as a whole
        }

        case "ExportNamedDeclaration":
        case "ExportAllDeclaration": {
          if (!node.source) break
          const target = resolveFile(file, node.source.value, pkg, fileAliases)
          if (node.type == "ExportAllDeclaration") add(target, "*")
          else
            node.specifiers.forEach((specifier) =>
              add(target, exportedName(specifier.local))
            )
          return
        }

        case "ImportExpression":
          add(
            resolveFile(file, stringValue(node.source), pkg, fileAliases),
            "*"
          )
          return

        case "VariableDeclarator": {
          // `const { a, b } = require("./x")`
          const init = node.init
          if (
            init?.type == "CallExpression" &&
            init.callee.name == "require" &&
            node.id.type == "ObjectPattern"
          ) {
            const target = resolveFile(
              file,
              stringValue(init.arguments[0]),
              pkg,
              fileAliases
            )
            node.id.properties.forEach((property) =>
              add(
                target,
                property.type == "Property" ? exportedName(property.key) : "*"
              )
            )
            return // the `require()` itself is handled here
          }
          break
        }

        case "CallExpression":
          if (node.callee.name == "require") {
            add(
              resolveFile(
                file,
                stringValue(node.arguments[0]),
                pkg,
                fileAliases
              ),
              "default"
            )
            return
          }
          break

        case "Literal":
        case "TemplateLiteral": {
          // a path to the file, e.g. a config loading a plugin by path
          const target = resolveFile(file, stringValue(node), pkg, fileAliases)
          if (target && target != file) add(target, "*")
          break
        }
      }

      for (const key of Object.keys(node)) {
        if (key == "parent") continue
        const value = node[key]
        if (Array.isArray(value)) value.forEach(visit)
        else if (value && typeof value.type == "string") visit(value)
      }
    }

    ast.body.forEach(visit)
  }

  for (const file of alsoScan) {
    const absolute = path.resolve(root, file)
    let source
    try {
      source = fs.readFileSync(absolute, "utf8")
    } catch {
      continue
    }
    for (const [, specifier] of source.matchAll(/["'`\s]([^"'`\s]+)/g))
      add(resolveFile(absolute, specifier, pkg, rootAliases), "*")
  }

  indexes.set(key, { imports, builtAt: Date.now() })
  return imports
}

const stringValue = (node) => {
  if (!node) return null
  if (node.type == "Literal" && typeof node.value == "string") return node.value
  if (node.type == "TemplateLiteral" && node.expressions.length == 0)
    return node.quasis[0].value.cooked
  return null
}

const exportName = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Require exported names to contain the file's name",
      url: meta.url,
    },
    schema: [
      {
        type: "object",
        properties: {
          // names exempt from the rule (e.g. `__`, `_n`)
          allow: { type: "array", items: { type: "string" } },
          // a Next.js project (see above)
          next: { type: "boolean" },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      name: "Expected the export “{{name}}” to contain the file name “{{key}}” (ignoring case, dashes, underscores and dots); rename it, or move it to a file it fits",
    },
  },

  create(context) {
    const { allow = [], next = false } = context.options[0] || {}
    if (next && isNextFile(context.filename, context.cwd)) return {}

    const keys = fileKeys(context.filename)
    const [key] = keys

    return {
      Program(program) {
        for (const [name, node] of [
          ...namedExports(program),
          ...commonJsExports(program).filter(([name]) => name != "default"),
        ]) {
          const normalized = name.replace(/_/g, "").toLowerCase()
          if (
            !allow.includes(name) &&
            !(next && NEXT_EXPORT_NAMES.has(name)) &&
            !keys.some((k) => normalized.includes(k))
          )
            context.report({ node, messageId: "name", data: { name, key } })
        }
      },
    }
  },
}

const noUnusedExport = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Disallow exports no other file imports",
      url: meta.url,
    },
    schema: [
      {
        type: "object",
        properties: {
          // the directory whose files are searched for imports (default: cwd)
          root: { type: "string" },
          // other files loading files by relative path (e.g. `.stylelintrc`)
          alsoScan: { type: "array", items: { type: "string" } },
          // the projects importing this package by its name (relative to root)
          consumers: { type: "array", items: { type: "string" } },
          // path aliases, as prefix → directory relative to root
          aliases: { type: "object", additionalProperties: { type: "string" } },
          // a Next.js project (see above)
          next: { type: "boolean" },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      unused:
        "“{{name}}” is exported but no other file imports it; remove the export (or the code, if nothing uses it)",
    },
  },

  create(context) {
    const {
      root = context.cwd,
      alsoScan = [],
      consumers = [],
      aliases = {},
      next = false,
    } = context.options[0] || {}
    const file = path.resolve(context.filename)
    if (path.basename(file).startsWith("_")) return {}
    if (next && isNextFile(file, path.resolve(context.cwd, root))) return {}

    return {
      Program(program) {
        const index = importIndex(
          path.resolve(context.cwd, root),
          alsoScan,
          consumers,
          aliases
        )
        if (!index) return

        const imported = index.get(file) || new Set()
        if (imported.has("*")) return

        const exports = [
          ...namedExports(program),
          ...commonJsExports(program),
          ...program.body
            .filter((node) => node.type == "ExportDefaultDeclaration")
            .map((node) => ["default", node]),
        ]

        for (const [name, node] of exports) {
          if (!imported.has(name))
            context.report({ node, messageId: "unused", data: { name } })
        }
      },
    }
  },
}

const plugin = {
  meta: { name: "underpress" },
  rules: {
    "export-name": exportName,
    "no-unused-export": noUnusedExport,
  },
}

export default plugin
