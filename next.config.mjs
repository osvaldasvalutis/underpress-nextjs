import { createRequire } from "node:module"
import { withPayload } from "@payloadcms/next/withPayload"

const require = createRequire(import.meta.url)

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
  // the site's URLs end with a slash. Next.js' own redirect would also catch
  // `/api` and `/admin`: EveryPay's webhook wouldn't follow it, and Payload builds
  // its URLs without one. `proxy.js` does it for the pages only, and
  // `components/link` adds the slash to links
  trailingSlash: true,
  skipTrailingSlashRedirect: true,
  experimental: {
    // `(frontend)` and `(payload)` have their own root layouts, so there's
    // none to compose a global 404 from: `app/global-not-found.js`
    globalNotFound: true,
  },
  // read when a page is made again after the CMS changes
  outputFileTracingIncludes: { "/*": ["./content/markdown/**/*"] },
  turbopack: {
    rules: {
      "css.custom-media": {
        loaders: [require.resolve("./scripts/custom-media-loader.js")],
        as: "*.js",
      },
      "*.svg": {
        condition: { not: { query: /(^|[?&])url(?=&|$)/ } },
        // the icons are scaled by their `viewBox`, which svgo would drop, to
        // what the CSS says
        loaders: [
          {
            loader: "@svgr/webpack",
            options: { svgo: false, dimensions: false },
          },
        ],
        as: "*.js",
      },
    },
  },
  // keeps the site out of search engines until it's launched: see TODO in
  // `README.md`. `robots.js` has to let them in, or they'd never see this
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
    ]
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "underpress.lt" }],
        destination: "https://www.underpress.lt/:path*",
        permanent: true,
      },
      { source: "/kaledos", destination: "/kaledos.pdf", permanent: true },
      {
        source: "/parduotuve/meniu-korteles/formines-meniu-korteles",
        destination: "/parduotuve/meniu-korteles/formines/",
        permanent: true,
      },
      {
        source: "/parduotuve/meniu-korteles/formines-meniu-korteles/:product",
        destination: "/parduotuve/meniu-korteles/formines/:product/",
        permanent: true,
      },
      {
        source:
          "/parduotuve/kokteiliu-lenteles/kokteiliu-meniu-lentele-barselona-kopija",
        destination:
          "/parduotuve/kokteiliu-lenteles/kokteiliu-meniu-lentele-barselona/",
        permanent: true,
      },
    ]
  },
}

export default withPayload(nextConfig)
