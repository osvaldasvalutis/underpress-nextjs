// a Payload upload as `components/image` takes it
export function getImageData(upload) {
  if (!upload?.url) return null

  const sizes = Object.values(upload.sizes || {}).filter(({ url }) => url)
  const largest = Math.max(0, ...sizes.map(({ width }) => width))
  // the original isn't as light as the sizes: only when it's noticeably larger
  // than the largest one made of it
  const files = upload.width > largest * 1.2 ? [...sizes, upload] : sizes

  return {
    id: upload.id,
    alt: upload.alt || "",
    width: upload.width,
    height: upload.height,
    files: files.map(({ url, width }) => ({ url, width })),
  }
}
