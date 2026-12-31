// made anew for each call: the storage plugin keeps the uploaded file in the
// context, and with a shared one the next calls would upload that file again
const getTrusted = () => ({
  overrideAccess: true,
  context: { skipRevalidate: true },
})

async function createFile(payload, name, load) {
  const { data, mimetype } = await load()

  const { id } = await payload.create({
    ...getTrusted(),
    collection: "instagram-media",
    data: {},
    file: { data, mimetype, name, size: data.length },
  })

  return id
}

// uploads `media`, `[{ image, video }]` of functions that load the file as
// `{ data, mimetype }`, and creates the document `getDocument` makes of the
// files' ids
export async function createInstagramMedia(
  payload,
  { name, media, collection, getDocument }
) {
  const files = []
  const createdIds = []

  try {
    for (const [i, { image, video }] of media.entries()) {
      const file = {}

      if (image) {
        file.image = await createFile(payload, `${name}-${i + 1}.jpg`, image)
        createdIds.push(file.image)
      }
      if (video) {
        file.video = await createFile(payload, `${name}-${i + 1}.mp4`, video)
        createdIds.push(file.video)
      }
      files.push(file)
    }

    return await payload.create({
      ...getTrusted(),
      collection,
      data: getDocument(files),
    })
  } catch (error) {
    // or the next sync would upload the same files again next to these
    for (const id of createdIds)
      await payload.delete({
        ...getTrusted(),
        collection: "instagram-media",
        id,
      })
    throw error
  }
}
