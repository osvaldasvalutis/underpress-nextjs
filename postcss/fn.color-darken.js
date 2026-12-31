// CSS's `color-mix` allows to set the opacity for hex color values, e.g.:
// color: color-darken(var(--color-red), 0.5)

module.exports = function (color, opacity) {
  opacity = parseFloat(opacity) * 100

  return `color-mix(in srgb, ${color} ${opacity}%, #000)`
}
