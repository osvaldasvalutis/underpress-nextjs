import { getUrl } from "@/app/_lib/url"

export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api"] },
    sitemap: getUrl("/sitemap.xml"),
  }
}
