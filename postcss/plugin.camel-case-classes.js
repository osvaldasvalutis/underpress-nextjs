// Turbopack exports a CSS module's class as it's written, so `.is-active`
// would only be `style["is-active"]`: renames it to what `style.isActive` reads.
// `:global(…)` names someone else's classes, so those stay
const toCamelCase = (name) =>
  name.replace(/-+([a-z0-9])/g, (_, char) => char.toUpperCase())

const plugin = () => ({
  postcssPlugin: "camel-case-classes",
  OnceExit(root, { result }) {
    if (!/\.module\.css$/.test(result.opts.from?.split("?")[0] || "")) return

    root.walkRules((rule) => {
      rule.selector = rule.selector.replace(
        /:global\([^)]*\)|\.(-?[_a-zA-Z][\w-]*)/g,
        (match, name) => (name ? `.${toCamelCase(name)}` : match)
      )
    })
  },
})
plugin.postcss = true

module.exports = plugin
