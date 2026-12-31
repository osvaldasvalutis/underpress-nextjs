import { expect, test, vi } from "vitest"

import { getInstagramVideos } from "@/app/_lib/instagram"

const docs = vi.hoisted(() => ({}))
vi.mock("@/app/_lib/payload", () => ({
  cachePayloadQuery: (query) => query,
  getPayloadInstance: () => ({
    find: async ({ collection }) => ({ docs: docs[collection] }),
  }),
}))

test("has the latest videos, then the posts’, newest first", async () => {
  docs["instagram-videos"] = [{ video: { url: "latest.mp4" } }]
  docs["instagram-posts"] = [
    // a pinned one comes first
    { date: "2026-01-01", media: [{ video: { url: "old.mp4" } }] },
    {
      date: "2026-12-01",
      media: [{ image: { url: "a.jpg" } }, { video: { url: "new.mp4" } }],
    },
  ]

  expect((await getInstagramVideos()).map(({ video }) => video)).toEqual([
    "latest.mp4",
    "new.mp4",
    "old.mp4",
  ])
})
