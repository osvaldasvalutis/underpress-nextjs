import { accessAdmin } from "./access.js"
import { imageUpload } from "./image-upload.js"

const instagramMedia = {
  slug: "instagram-media",
  labels: { singular: "Instagram file", plural: "Instagram files" },
  access: accessAdmin,
  admin: { group: "Instagram" },
  upload: { ...imageUpload, mimeTypes: ["image/*", "video/mp4"] },
  fields: [],
}

export default instagramMedia
