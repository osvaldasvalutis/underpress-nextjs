import path from "node:path"
import { fileURLToPath } from "node:url"
import { postgresAdapter } from "@payloadcms/db-postgres"
import { s3Storage } from "@payloadcms/storage-s3"
import { buildConfig } from "payload"
import sharp from "sharp"

import instagramMedia from "./collections/instagram-media.js"
import instagramPosts from "./collections/instagram-posts.js"
import instagramVideos from "./collections/instagram-videos.js"
import shopCategories from "./collections/shop-categories.js"
import shopImages from "./collections/shop-images.js"
import shopOrders from "./collections/shop-orders.js"
import shopProducts from "./collections/shop-products.js"
import users from "./collections/users.js"
import { configName } from "./lib/config.mjs"

const ROOT = path.dirname(fileURLToPath(import.meta.url))

const storedIn = (prefix) => ({
  prefix,
  // visitors get the files from the bucket or the CDN, not through a function
  disablePayloadAccessControl: true,
  generateFileURL: ({ filename, prefix: folder }) =>
    `${process.env.NEXT_PUBLIC_MEDIA_ORIGIN}/${folder}/${encodeURIComponent(filename)}`,
})

export default buildConfig({
  secret: process.env.PAYLOAD_SECRET || "",
  admin: {
    user: users.slug,
    importMap: {
      baseDir: ROOT,
      importMapFile: path.resolve(ROOT, "app/(payload)/admin/import-map.js"),
    },
    meta: { titleSuffix: ` — ${configName}` },
  },
  collections: [
    shopProducts,
    shopCategories,
    shopImages,
    shopOrders,
    instagramPosts,
    instagramVideos,
    instagramMedia,
    users,
  ],
  graphQL: { disable: true },
  telemetry: false,
  typescript: { autoGenerate: false },
  sharp,
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL },
    migrationDir: path.resolve(ROOT, "migrations"),
    push: false,
  }),
  plugins: [
    s3Storage({
      bucket: process.env.S3_BUCKET || "",
      collections: {
        [shopImages.slug]: storedIn("shop"),
        [instagramMedia.slug]: storedIn("instagram"),
      },
      config: {
        endpoint: process.env.S3_ENDPOINT,
        region: process.env.S3_REGION,
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID || "",
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || "",
        },
        forcePathStyle: true,
      },
    }),
  ],
})
