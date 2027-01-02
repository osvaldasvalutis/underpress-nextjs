import striptags from "striptags"

import { configName } from "@/lib/config.mjs"
import { getUrlPath } from "./url.js"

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
      siteName: configName,
      title,
      description: shortDescription,
      url: getUrlPath(path),
      locale: "lt_LT",
      type: "website",
      images: [image || "/images/social.png"],
    },
  }
}
