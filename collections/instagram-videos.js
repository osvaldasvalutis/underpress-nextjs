import { accessAdmin } from "./access.js"
import { mainImageCell } from "./main-image-cell.js"
import { revalidateHooks } from "./revalidate.js"

const hooks = revalidateHooks("instagram")

async function deleteFiles({ doc, req }) {
  for (const file of [doc.image, doc.video])
    if (file)
      await req.payload.delete({
        collection: "instagram-media",
        id: file.id ?? file,
        overrideAccess: true,
        req,
      })
}

const instagramVideos = {
  slug: "instagram-videos",
  labels: {
    singular: "Instagram video",
    plural: "Instagram videos",
  },
  access: accessAdmin,
  admin: {
    useAsTitle: "shortcode",
    defaultColumns: ["shortcode", "image", "date"],
    group: "Instagram",
    description:
      "The 5 latest videos that aren’t among the Instagram posts, for the home page’s background. Updated automatically: when there’s a newer one, the oldest is deleted.",
  },
  defaultSort: "-date",
  hooks: { ...hooks, afterDelete: [...hooks.afterDelete, deleteFiles] },
  fields: [
    {
      name: "instagramId",
      label: "Instagram file ID",
      type: "text",
      required: true,
      unique: true,
      index: true,
      admin: { position: "sidebar", readOnly: true },
    },
    {
      name: "shortcode",
      label: "Instagram shortcode",
      type: "text",
      required: true,
      admin: { position: "sidebar", readOnly: true },
    },
    {
      name: "date",
      label: "Date",
      type: "date",
      required: true,
      index: true,
      admin: { position: "sidebar" },
    },
    {
      name: "image",
      label: "Image",
      type: "upload",
      relationTo: "instagram-media",
      admin: { components: mainImageCell },
    },
    {
      name: "video",
      label: "Video",
      type: "upload",
      relationTo: "instagram-media",
      required: true,
    },
  ],
}

export default instagramVideos
