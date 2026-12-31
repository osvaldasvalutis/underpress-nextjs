import "server-only"
import config from "@payload-config"
import { unstable_cache } from "next/cache"
import { getPayload } from "payload"

export const getPayloadInstance = () => getPayload({ config })

// the pages' data, kept until the CMS changes something under the tag
// (`collections/revalidate.js`), so that visits don't wake the database up
export const cachePayloadQuery = (query, key, tag) =>
  unstable_cache(query, [key], { tags: [tag] })
