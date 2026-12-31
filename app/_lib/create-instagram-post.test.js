import { expect, test, vi } from "vitest"

import { createInstagramPost } from "@/app/_lib/create-instagram-post"

const load = async () => ({ data: Buffer.from("a"), mimetype: "image/jpeg" })
const post = { shortcode: "AbC", caption: "Kvietimai. Tekstas", date: "2026" }

const getPayload = (create) => ({
  count: vi.fn(async () => ({ totalDocs: 0 })),
  create,
  delete: vi.fn(),
})

test("saves the files, then the post with them", async () => {
  let id = 0
  const create = vi.fn(async () => ({ id: ++id }))

  await createInstagramPost(getPayload(create), {
    ...post,
    media: [{ image: load, video: load }, { image: load }],
  })

  expect(create.mock.calls.at(-1)[0]).toMatchObject({
    collection: "instagram-posts",
    data: {
      title: "Kvietimai",
      slug: "kvietimai",
      media: [{ image: 1, video: 2 }, { image: 3 }],
    },
  })
})

test("gives each call a context of its own", async () => {
  // the storage plugin keeps the file there: with a shared one the next
  // uploads are lost
  const create = vi.fn(async () => ({ id: 1 }))
  await createInstagramPost(getPayload(create), {
    ...post,
    media: [{ image: load }, { image: load }],
  })

  const contexts = create.mock.calls.map(([{ context }]) => context)
  expect(new Set(contexts).size).toBe(3)
})

test("removes the files when the post can’t be saved", async () => {
  const create = vi.fn(async ({ collection }) => {
    if (collection === "instagram-posts") throw new Error("no")
    return { id: 7 }
  })
  const payload = getPayload(create)

  await expect(
    createInstagramPost(payload, { ...post, media: [{ image: load }] })
  ).rejects.toThrow("no")
  expect(payload.delete).toHaveBeenCalledWith(
    expect.objectContaining({ collection: "instagram-media", id: 7 })
  )
})
