import { expect, test } from "vitest"

import { imageUpload } from "./image-upload.js"

const { adminThumbnail } = imageUpload
const url = "https://media.test/shop/a.jpg"

test("shows the smallest size in the admin", () => {
  const w320 = { url: "https://media.test/shop/a-320x213.webp" }
  const doc = { mimeType: "image/jpeg", url, sizes: { w320 } }
  expect(adminThumbnail({ doc })).toBe(w320.url)
})

test("shows the image itself when it’s too small to have sizes", () => {
  const doc = { mimeType: "image/jpeg", url, sizes: { w320: { url: null } } }
  expect(adminThumbnail({ doc })).toBe(url)
})

test("has no thumbnail for a video", () => {
  expect(adminThumbnail({ doc: { mimeType: "video/mp4", url } })).toBeNull()
})
