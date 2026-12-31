import { beforeEach, expect, test, vi } from "vitest"

import { syncVideos } from "@/app/api/instagram-sync/sync-videos"

const load = async () => ({ data: Buffer.from("a"), mimetype: "video/mp4" })
const getSaved = (day) => ({
  id: day,
  instagramId: `v${day}`,
  date: `2026-12-${String(day).padStart(2, "0")}T00:00:00.000Z`,
})
const getVideo = (day) => ({
  ...getSaved(day),
  shortcode: `s${day}`,
  image: load,
  video: load,
})
const payload = {
  find: vi.fn(),
  create: vi.fn(),
  delete: vi.fn(),
}
const getCreated = () =>
  payload.create.mock.calls
    .filter(([{ collection }]) => collection === "instagram-videos")
    .map(([{ data }]) => data.instagramId)
const getDeleted = () => payload.delete.mock.calls.map(([{ id }]) => id)

beforeEach(() => {
  vi.resetAllMocks()
  payload.create.mockResolvedValue({ id: 100 })
})

test("saves the 5 latest ones", async () => {
  payload.find.mockResolvedValue({ docs: [] })
  await syncVideos(payload, [7, 6, 5, 4, 3, 2].map(getVideo))
  expect(getCreated()).toEqual(["v7", "v6", "v5", "v4", "v3"])
  expect(getDeleted()).toEqual([])
})

test("replaces the oldest one with a newer one", async () => {
  payload.find.mockResolvedValue({ docs: [5, 4, 3, 2, 1].map(getSaved) })
  await syncVideos(payload, [6, 5, 4, 3, 2, 1].map(getVideo))
  expect(getCreated()).toEqual(["v6"])
  expect(getDeleted()).toEqual([1])
})

test("changes nothing when there’s nothing new", async () => {
  // the fifth isn't on Instagram anymore, an older one doesn't take its place
  payload.find.mockResolvedValue({ docs: [6, 5, 4, 3, 2].map(getSaved) })
  await syncVideos(payload, [6, 5, 4, 3, 1].map(getVideo))
  expect(getCreated()).toEqual([])
  expect(getDeleted()).toEqual([])
})

test("keeps the oldest one when the newer one fails", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {})
  payload.find.mockResolvedValue({ docs: [5, 4, 3, 2, 1].map(getSaved) })
  payload.create.mockRejectedValue(new Error("no"))

  expect(await syncVideos(payload, [getVideo(6)])).toMatchObject({ failed: 1 })
  expect(getDeleted()).toEqual([])
})
