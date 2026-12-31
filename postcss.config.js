const path = require("path")

const fnEmify = require("./postcss/fn.emify.js")
const fnRemify = require("./postcss/fn.remify.js")
const fnColorOpacity = require("./postcss/fn.color-opacity.js")
const fnColorLighten = require("./postcss/fn.color-lighten.js")
const fnColorDarken = require("./postcss/fn.color-darken.js")

module.exports = {
  plugins: {
    "postcss-import": {},
    "postcss-mixins": {
      mixinsFiles: path.resolve(__dirname, "./postcss/mixin.*.css"),
    },
    "postcss-simple-vars": {
      silent: true,
    },
    "postcss-functions": {
      functions: {
        emify: fnEmify,
        remify: fnRemify,
        "color-opacity": fnColorOpacity,
        "color-lighten": fnColorLighten,
        "color-darken": fnColorDarken,
      },
    },
    "@csstools/postcss-global-data": {
      files: [path.resolve(__dirname, "./postcss/css.custom-media")],
    },
    "postcss-custom-media": {},
    "postcss-inline-svg": {
      paths: [path.resolve(__dirname, "icons")],
    },
    // compiles nesting away before Next's production CSS minification, which
    // used to flatten native nesting wrongly (e.g. mixin declarations moved into
    // the parent rule): https://github.com/postcss/postcss-mixins/issues/171,
    // https://github.com/vercel/next.js/issues/67193. Follows the CSS Nesting
    // spec as browsers do: `&` is `:is(<parent>)`, so `& + &` and `.state &`
    // under a complex parent (`.list li`, `.button svg`) match as they would
    // natively, which `postcss-nested`'s Sass-like text substitution broke, and
    // declarations keep their order. Like native nesting, a selector-list parent
    // gives its nested rules the specificity of its most specific selector.
    // (`noIsPseudoSelector` only applies to the legacy `edition: "2021"`)
    "postcss-nesting": {},
    "@csstools/postcss-media-minmax": {},
    "@csstools/postcss-text-decoration-shorthand": {},
    [path.resolve(__dirname, "./postcss/plugin.camel-case-classes.js")]: {},
    // "autoprefixer": {
    //   env: process.env.NODE_ENV,
    //   flexbox: false,
    //   grid: false,
    // },
  },
}
