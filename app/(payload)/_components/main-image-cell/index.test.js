// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, expect, test, vi } from "vitest"

import MainImageCell from "@/app/(payload)/_components/main-image-cell"

const payload = {
  findByID: vi.fn(async ({ collection, id }) =>
    id === 404
      ? null
      : { thumbnailURL: `https://media.test/${collection}/${id}` }
  ),
}
const show = async (props) =>
  render(await MainImageCell({ payload, ...props })).container

afterEach(() => {
  cleanup()
})

test.each([
  [
    "a product",
    { type: "upload", relationTo: "shop-images" },
    [7, 8],
    "shop-images/7",
  ],
  [
    "a video",
    { type: "upload", relationTo: "instagram-media" },
    5,
    "instagram-media/5",
  ],
  [
    "a post",
    { type: "array" },
    [{ image: 3 }, { image: 4 }],
    "instagram-media/3",
  ],
])("shows the main image of %s", async (_, field, cellData, path) => {
  const container = await show({ field, cellData })
  expect(container.querySelector("img").src).toBe(`https://media.test/${path}`)
})

test.each([
  ["nothing is chosen", { type: "upload", relationTo: "shop-images" }, []],
  ["the first slide has no image", { type: "array" }, [{ video: 1 }]],
  ["the image is gone", { type: "upload", relationTo: "shop-images" }, 404],
])("shows a dash when %s", async (_, field, cellData) => {
  const container = await show({ field, cellData })
  expect(container.querySelector("img")).toBeNull()
  expect(screen.getByText("—")).toBeTruthy()
})
