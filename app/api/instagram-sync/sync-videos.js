import { createInstagramMedia } from "@/app/_lib/create-instagram-media"

const LIMIT = 5

const getNewest = (videos) =>
  videos.toSorted((a, b) => new Date(b.date) - new Date(a.date)).slice(0, LIMIT)

export async function syncVideos(payload, videos) {
  const { docs: saved } = await payload.find({
    collection: "instagram-videos",
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })
  const savedIds = new Set(saved.map(({ instagramId }) => instagramId))
  const missing = videos.filter(({ instagramId }) => !savedIds.has(instagramId))
  const result = { created: 0, deleted: 0, failed: 0 }
  const available = [...saved]

  for (const video of getNewest([...saved, ...missing])) {
    if (savedIds.has(video.instagramId)) continue

    const { instagramId, shortcode, date, image, video: file } = video
    try {
      await createInstagramMedia(payload, {
        name: `video-${instagramId}`,
        media: [{ image, video: file }],
        collection: "instagram-videos",
        getDocument: ([files]) => ({ instagramId, shortcode, date, ...files }),
      })
      available.push(video)
      result.created += 1
    } catch (error) {
      result.failed += 1
      console.error("Instagram sync:", shortcode, error.message)
    }
  }

  // of what's really saved: an older one stays when a newer one has failed
  const kept = new Set(getNewest(available))
  for (const video of saved) {
    if (kept.has(video)) continue
    await payload.delete({
      collection: "instagram-videos",
      id: video.id,
      overrideAccess: true,
    })
    result.deleted += 1
  }

  return result
}
