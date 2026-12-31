import style from "./index.module.css"

// `cellData`: an image, a list of them or a list of slides, by their ids
export default async function MainImageCell({ cellData, field, payload }) {
  const first = Array.isArray(cellData) ? cellData[0] : cellData
  const id = field.type === "array" ? first?.image : first
  if (!id) return "—"

  const image = await payload.findByID({
    collection: field.relationTo ?? "instagram-media",
    id,
    depth: 0,
    disableErrors: true,
    // the row it's in is shown to those who may see it already
    overrideAccess: true,
  })
  if (!image?.thumbnailURL) return "—"

  // the row has the title next to it, so there's nothing to say in `alt`
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={image.thumbnailURL}
      alt=""
      loading="lazy"
      className={style.image}
    />
  )
}
