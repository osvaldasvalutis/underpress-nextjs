import slugify from "slugify"

import { createInstagramMedia } from "./create-instagram-media.js"
import { parseInstagramCaption } from "./instagram-caption.js"

// `overrides`: a title, description, slug or tags other than the caption's
export async function createInstagramPost(
  payload,
  { shortcode, caption, date, media, overrides }
) {
  const parsed = parseInstagramCaption(caption)
  const title = overrides?.title || parsed.title || "Spaudos darbas"
  let slug = overrides?.slug || slugify(title, { lower: true, strict: true })

  if (!overrides?.slug) {
    const { totalDocs } = await payload.count({
      collection: "instagram-posts",
      where: { slug: { equals: slug } },
      overrideAccess: true,
    })
    // `slug-field` slugifies it again, so in the same case
    if (totalDocs || !parsed.title)
      slug = slugify(`${slug}-${shortcode}`, { lower: true, strict: true })
  }

  return createInstagramMedia(payload, {
    name: shortcode,
    media,
    collection: "instagram-posts",
    getDocument: (files) => ({
      shortcode,
      title,
      slug,
      date,
      description: overrides?.description ?? parsed.description,
      tags: overrides?.tags || parsed.tags,
      pinned: overrides?.pinned,
      media: files,
    }),
  })
}
