// with the extension: Payload's CLI loads this file with Node, not a bundler
import { revalidateTag } from "next/cache.js"

function revalidate(tag) {
  try {
    revalidateTag(tag, { expire: 0 })
  } catch {
    // outside of a Next.js request (`payload run scripts/…`) there's no cache
  }
}

export function revalidateHooks(tag) {
  return {
    afterChange: [
      ({ doc, context }) => {
        if (!context.skipRevalidate) revalidate(tag)
        return doc
      },
    ],
    afterDelete: [({ doc }) => (revalidate(tag), doc)],
  }
}
