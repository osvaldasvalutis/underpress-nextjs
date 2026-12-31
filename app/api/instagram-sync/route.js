import { timingSafeEqual } from "node:crypto"
import { revalidateTag } from "next/cache"

import { createInstagramPost } from "@/app/_lib/create-instagram-post"
import { fetchInstagramApi } from "@/app/_lib/instagram-api"
import { getPayloadInstance } from "@/app/_lib/payload"
import { syncVideos } from "./sync-videos"

export const maxDuration = 300

// the first sync has years of posts to go through: it stops before the
// function is killed, and the next one goes on from there
const TIME_LIMIT = 200 * 1000

function isAuthorized(request) {
  const secret = process.env.CRON_SECRET
  if (!secret) return false

  const expected = Buffer.from(`Bearer ${secret}`)
  const given = Buffer.from(request.headers.get("authorization") || "")
  return expected.length === given.length && timingSafeEqual(expected, given)
}

async function sync(payload) {
  const startedAt = Date.now()
  const { posts, videos } = await fetchInstagramApi()
  const result = {
    created: 0,
    failed: 0,
    isComplete: true,
    videos: await syncVideos(payload, videos),
  }

  const { docs } = await payload.find({
    collection: "instagram-posts",
    select: { shortcode: true },
    pagination: false,
    overrideAccess: true,
  })
  const existing = new Set(docs.map(({ shortcode }) => shortcode))

  for (const post of posts) {
    if (existing.has(post.shortcode)) continue
    if (Date.now() - startedAt > TIME_LIMIT)
      return { ...result, isComplete: false }

    try {
      await createInstagramPost(payload, post)
      result.created += 1
    } catch (error) {
      result.failed += 1
      console.error("Instagram sync:", post.shortcode, error.message)
    }
  }

  return result
}

export async function GET(request) {
  if (!isAuthorized(request))
    return Response.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const result = await sync(await getPayloadInstance())
    if (result.created || result.videos.created)
      revalidateTag("instagram", { expire: 0 })
    return Response.json(result)
  } catch (error) {
    console.error("Instagram sync:", error.message)
    return Response.json({ error: error.message }, { status: 500 })
  }
}
