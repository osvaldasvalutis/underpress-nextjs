import { accessAdmin } from "./access.js"
import { mainImageCell } from "./main-image-cell.js"
import { revalidateHooks } from "./revalidate.js"
import { slugField } from "./slug-field.js"

const instagramPosts = {
  slug: "instagram-posts",
  labels: { singular: "Instagram post", plural: "Instagram posts" },
  access: accessAdmin,
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "media", "date", "hidden"],
    group: "Instagram",
    description:
      "Posts are added from Instagram automatically. The title, slug, description and tags can be changed: the sync never overwrites them.",
  },
  defaultSort: "-date",
  hooks: revalidateHooks("instagram"),
  fields: [
    { name: "title", label: "Title", type: "text", required: true },
    slugField("title"),
    {
      name: "description",
      label: "Description",
      type: "textarea",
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
      // the part of the post's URL, the same whichever API it came from
      name: "shortcode",
      label: "Instagram shortcode",
      type: "text",
      required: true,
      unique: true,
      index: true,
      admin: { position: "sidebar", readOnly: true },
    },
    {
      name: "hidden",
      label: "Hide from the site",
      type: "checkbox",
      defaultValue: false,
      admin: { position: "sidebar" },
    },
    {
      name: "pinned",
      label: "Pin to the top",
      type: "checkbox",
      defaultValue: false,
      admin: { position: "sidebar" },
    },
    { name: "tags", label: "Tags", type: "text", hasMany: true },
    {
      name: "media",
      label: "Images and videos",
      labels: { singular: "Slide", plural: "Slides" },
      type: "array",
      admin: { components: mainImageCell },
      fields: [
        {
          type: "row",
          fields: [
            {
              name: "image",
              label: "Image",
              type: "upload",
              relationTo: "instagram-media",
            },
            {
              name: "video",
              label: "Video",
              type: "upload",
              relationTo: "instagram-media",
            },
          ],
        },
      ],
    },
  ],
}

export default instagramPosts
