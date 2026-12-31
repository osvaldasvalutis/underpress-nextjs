import postcss from "postcss"
import { expect, test } from "vitest"

import plugin from "./plugin.camel-case-classes.js"

const run = async (css, from) =>
  (await postcss([plugin()]).process(css, { from })).css

test("renames the classes of a CSS module", async () => {
  expect(await run(".is-active .big-title-2 {}", "a.module.css")).toBe(
    ".isActive .bigTitle2 {}"
  )
})

test("leaves other packages’ classes and other files alone", async () => {
  expect(
    await run(".is-active :global(.swiper-slide) {}", "a.module.css")
  ).toBe(".isActive :global(.swiper-slide) {}")
  expect(await run(".is-active {}", "global.css")).toBe(".is-active {}")
})
