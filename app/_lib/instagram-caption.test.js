import { expect, test } from "vitest"

import { parseInstagramCaption } from "@/app/_lib/instagram-caption"

test("takes the first sentence for the title and the rest for the description", () => {
  expect(
    parseInstagramCaption(
      "💖 Kvietimai. Ant popieriaus.\n\n#kvietimai #vestuves"
    )
  ).toEqual({
    title: "💖 Kvietimai",
    description: "Ant popieriaus.",
    tags: ["kvietimai", "vestuves"],
  })
})

test("takes what’s before the hashtags when there’s no sentence", () => {
  expect(parseInstagramCaption("Kvietimai\n#kvietimai")).toEqual({
    title: "Kvietimai",
    description: "",
    tags: ["kvietimai"],
  })
})

test("handles a post without a caption", () => {
  expect(parseInstagramCaption(undefined)).toEqual({
    title: "",
    description: "",
    tags: [],
  })
})
