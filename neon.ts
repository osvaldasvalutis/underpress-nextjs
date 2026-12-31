import { defineConfig } from "@neon/config/v1"

export default defineConfig({
  buckets: {
    // read by visitors, directly or through a CDN (`NEXT_PUBLIC_MEDIA_ORIGIN`);
    // an access level can't be changed once the bucket exists
    media: { access: "public_read" },
    uploads: { access: "private" },
  },
})
