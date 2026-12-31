import striptags from "striptags"

import { getUrlPath } from "./url.js"

export const META_SITE_NAME = "UnderPress"

const DESCRIPTION_LENGTH = 240

function getDescription(html) {
  const text = striptags(html || "", [], " ")
    .replace(/\s+/g, " ")
    .trim()

  return text.length > DESCRIPTION_LENGTH
    ? `${text.slice(0, DESCRIPTION_LENGTH - 1).trimEnd()}…`
    : text || undefined
}

// `path`: without a trailing slash
export function getMeta({ title, description, path, image, noIndex }) {
  const shortDescription = getDescription(description)

  return {
    title,
    description: shortDescription,
    alternates: { canonical: getUrlPath(path) },
    robots: noIndex ? { index: false } : undefined,
    openGraph: {
      siteName: META_SITE_NAME,
      title,
      description: shortDescription,
      url: getUrlPath(path),
      locale: "lt_LT",
      type: "website",
      images: [image || "/images/social.png"],
    },
  }
}
