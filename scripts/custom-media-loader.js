// Turns `postcss/css.custom-media` into a JS module at build time, so JS uses
// the same breakpoints as CSS:
//
//   import customMedia from "@/postcss/css.custom-media"
//   customMedia.mobileDown // "(width < 48em)"
//
// Names are camelCased (`--mobile-down` → `mobileDown`) and aliases
// (`@custom-media --x (--mobile-down)`) are resolved; an unknown or circular
// one fails the build. The file is plain `@custom-media` rules, so it's parsed
// without PostCSS.

const RULE = /@custom-media\s+--([\w-]+)\s+([^;]+);/g
const COMMENT = /\/\*[\s\S]*?\*\//g
const ALIAS = /\(\s*--([\w-]+)\s*\)/g

const camelCase = (name) =>
  name.replace(/-+(\w)/g, (_, letter) => letter.toUpperCase())

function customMediaLoader(source) {
  const queries = {}

  for (const [, name, query] of source.replace(COMMENT, "").matchAll(RULE)) {
    queries[name] = query.trim()
  }

  const resolve = (name, chain) =>
    queries[name].replace(ALIAS, (alias, aliasName) => {
      if (!(aliasName in queries)) {
        throw new Error(`Unknown custom media \`${alias}\` in \`--${name}\``)
      }

      if (chain.includes(aliasName)) {
        throw new Error(
          `Circular custom media \`--${[...chain, aliasName].join(" → --")}\``
        )
      }

      return resolve(aliasName, [...chain, aliasName])
    })

  const customMedia = Object.fromEntries(
    Object.keys(queries).map((name) => [camelCase(name), resolve(name, [name])])
  )

  return `export default ${JSON.stringify(customMedia, null, 2)};\n`
}

module.exports = customMediaLoader
