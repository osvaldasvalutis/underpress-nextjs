import { accessAdmin } from "./access.js"
import { imageUpload } from "./image-upload.js"
import { revalidateHooks } from "./revalidate.js"

const shopImages = {
  slug: "shop-images",
  labels: { singular: "Image", plural: "Images" },
  access: accessAdmin,
  admin: { group: "Shop" },
  upload: { ...imageUpload, mimeTypes: ["image/*"] },
  hooks: revalidateHooks("shop"),
  fields: [
    {
      name: "alt",
      label: "Description",
      type: "text",
      admin: { description: "When empty, the product’s title is used." },
    },
  ],
}

export default shopImages
