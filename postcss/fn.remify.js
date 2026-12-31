const { convert } = require("@pierreburel/rem")

module.exports = function (value) {
  value = value
    .split(" ")
    // unitless numbers are pixels; `auto`, `%` etc. stay as they are
    .map((v) => (/^-?[\d.]+$/.test(v) ? `${v}px` : v))
    .join(" ")

  return convert(value, "rem", { baseline: 16 })
}
