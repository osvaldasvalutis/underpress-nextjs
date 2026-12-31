// the widths the site serves, made once at upload, so that images need no
// paid optimization at request time (`app/_components/image`)
export const imageUpload = {
  // the name of a size alone gives an address of Payload's API, which doesn't
  // serve the files (`disablePayloadAccessControl` in `payload.config.js`)
  adminThumbnail: ({ doc }) => {
    const isImage = doc.mimeType?.startsWith("image/")
    return doc.sizes?.w320?.url || (isImage ? doc.url : null)
  },
  imageSizes: [320, 640, 1080, 1600].map((width) => ({
    name: `w${width}`,
    width,
    formatOptions: { format: "webp", options: { quality: 82 } },
  })),
  resizeOptions: { width: 2400, withoutEnlargement: true },
}
