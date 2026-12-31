import { beforeEach, expect, test, vi } from "vitest"

import { GET } from "@/app/api/instagram-sync/route"

const mocks = vi.hoisted(() => ({
  payload: { find: vi.fn() },
  createInstagramPost: vi.fn(),
  syncVideos: vi.fn(),
  revalidateTag: vi.fn(),
}))
vi.mock("next/cache", () => ({ revalidateTag: mocks.revalidateTag }))
vi.mock("@/app/_lib/payload", () => ({
  getPayloadInstance: () => mocks.payload,
}))
vi.mock("@/app/_lib/create-instagram-post", () => ({
  createInstagramPost: mocks.createInstagramPost,
}))
vi.mock("@/app/api/instagram-sync/sync-videos", () => ({
  syncVideos: mocks.syncVideos,
}))

const call = (secret) =>
  GET(
    new Request("https://a.test", {
      headers: secret ? { authorization: `Bearer ${secret}` } : {},
    })
  )
const image = { media_type: "IMAGE", media_url: "https://cdn.test/a.jpg" }
const video = {
  media_type: "VIDEO",
  media_url: "https://cdn.test/a.mp4",
  thumbnail_url: "https://cdn.test/cover.jpg",
}
const getPost = (code, ...files) => ({
  id: code,
  permalink: `https://www.instagram.com/p/${code}/`,
  timestamp: "2026-12-01T10:00:00+0000",
  ...(files.length > 1 ? { children: { data: files } } : files[0]),
})

beforeEach(() => {
  vi.resetAllMocks()
  vi.stubEnv("CRON_SECRET", "secret")
  vi.stubEnv("INSTAGRAM_ACCESS_TOKEN", "token")
  mocks.syncVideos.mockResolvedValue({ created: 0, deleted: 0, failed: 0 })
  mocks.payload.find.mockResolvedValue({ docs: [{ shortcode: "old" }] })
})

test.each([undefined, "guess"])("refuses the secret %s", async (secret) => {
  expect((await call(secret)).status).toBe(401)
})

test("refuses everyone when there’s no secret set", async () => {
  vi.stubEnv("CRON_SECRET", "")
  expect((await call("undefined")).status).toBe(401)
})

const stubInstagram = (...posts) => {
  const fetch = vi.fn(async (url) =>
    Response.json({
      data: url.includes("assigned_instagram_accounts") ? [{ id: "7" }] : posts,
    })
  )
  vi.stubGlobal("fetch", fetch)
  return fetch
}
const getCreatedPosts = () =>
  mocks.createInstagramPost.mock.calls.map(([, post]) => post)
const getSyncedVideos = () => mocks.syncVideos.mock.calls[0][1]

test("adds the new posts only", async () => {
  const fetch = stubInstagram(
    getPost("new", image, image),
    getPost("old", image, image)
  )
  const response = await call("secret")

  expect(await response.json()).toMatchObject({ created: 1, failed: 0 })
  expect(getCreatedPosts().map(({ shortcode }) => shortcode)).toEqual(["new"])
  expect(mocks.revalidateTag).toHaveBeenCalled()

  const [url, { headers }] = fetch.mock.calls[1]
  expect(url).toContain("/7/media?")
  expect(url).not.toContain("token")
  expect(headers.Authorization).toBe("Bearer token")
})

test("takes the posts that start with an image and have more", async () => {
  stubInstagram(
    getPost("photos", image, image),
    getPost("mixed", image, video),
    getPost("photo", image),
    getPost("reel", video),
    getPost("video-first", video, image)
  )
  await call("secret")

  expect(getCreatedPosts().map(({ shortcode }) => shortcode)).toEqual([
    "photos",
    "mixed",
  ])
  expect(getSyncedVideos().map(({ shortcode }) => shortcode)).toEqual([
    "reel",
    "video-first",
  ])
})

test("has no use for a video Instagram gives no file of but its cover", async () => {
  const unplayable = { ...video, media_url: undefined }
  stubInstagram(getPost("post", image, unplayable), getPost("reel", unplayable))
  await call("secret")

  expect(getCreatedPosts()[0].media[1]).toEqual({
    image: expect.any(Function),
    video: undefined,
  })
  expect(getSyncedVideos()).toEqual([])
})

test("shows a new video even when there are no new posts", async () => {
  stubInstagram(getPost("reel", video))
  mocks.syncVideos.mockResolvedValue({ created: 1, deleted: 1, failed: 0 })
  await call("secret")
  expect(mocks.revalidateTag).toHaveBeenCalled()
})

test("tells when the token doesn’t work", async () => {
  vi.stubGlobal("fetch", async () =>
    Response.json({ error: { message: "Expired" } }, { status: 401 })
  )
  const response = await call("secret")
  expect(response.status).toBe(500)
  expect((await response.json()).error).toContain("Expired")
  expect(mocks.syncVideos).not.toHaveBeenCalled()
})
