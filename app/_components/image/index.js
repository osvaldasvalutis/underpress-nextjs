import clsx from "clsx"

import style from "./index.module.css"

// `image`: from `getImageData`. Its sizes are made when it's uploaded, so
// there's nothing for `next/image` to optimize
export default function Image({
  image,
  alt = "",
  sizes = "100vw",
  loading = "lazy",
  className,
}) {
  const { files, width, height } = image

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={files.at(-1).url}
      srcSet={files.map((file) => `${file.url} ${file.width}w`).join(", ")}
      sizes={sizes}
      width={width}
      height={height}
      alt={alt}
      loading={loading}
      decoding="async"
      className={clsx(style.image, className)}
    />
  )
}
