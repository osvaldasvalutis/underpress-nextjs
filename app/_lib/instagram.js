import { getImageData } from "./image-data.js"
import { renderMarkdown } from "./markdown.js"
import { cachePayloadQuery, getPayloadInstance } from "./payload.js"

const linkHandles = (text) =>
  text.replace(
    /(^|\s)@([\w.]*\w)/g,
    '$1<a href="https://www.instagram.com/$2" target="_blank" rel="noopener">@$2</a>'
  )

const escapeHtml = (text) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;")

export const getInstagramPosts = cachePayloadQuery(
  async () => {
    const payload = await getPayloadInstance()
    const { docs } = await payload.find({
      collection: "instagram-posts",
      where: { hidden: { not_equals: true } },
      sort: ["-pinned", "-date"],
      depth: 1,
      pagination: false,
      overrideAccess: true,
    })

    return docs.map((post) => ({
      id: post.id,
      title: post.title,
      path: `/darbai/${post.slug}`,
      date: post.date,
      tags: post.tags || [],
      description: renderMarkdown(
        linkHandles(escapeHtml(post.description || ""))
      ),
      media: (post.media || [])
        .map(({ image, video }) => ({
          image: getImageData(image),
          video: video?.url || null,
        }))
        .filter(({ image, video }) => image || video),
    }))
  },
  "instagram-posts",
  "instagram"
)

const getLatestVideos = cachePayloadQuery(
  async () => {
    const payload = await getPayloadInstance()
    const { docs } = await payload.find({
      collection: "instagram-videos",
      sort: "-date",
      depth: 1,
      pagination: false,
      overrideAccess: true,
    })

    return docs.map(({ image, video }) => ({
      image: getImageData(image),
      video: video?.url || null,
    }))
  },
  "instagram-videos",
  "instagram"
)

// the latest ones first, then the posts', each newest first
export async function getInstagramVideos() {
  const [latest, posts] = await Promise.all([
    getLatestVideos(),
    getInstagramPosts(),
  ])
  const postsMedia = posts
    .toSorted((a, b) => new Date(b.date) - new Date(a.date))
    .flatMap(({ media }) => media)

  return [...latest, ...postsMedia].filter(({ video }) => video)
}
