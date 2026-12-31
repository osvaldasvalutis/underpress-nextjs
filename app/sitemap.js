import { getContentsPages, getContentsServices } from "@/app/_lib/contents"
import { getInstagramPosts } from "@/app/_lib/instagram"
import { getShopProducts, getShopCategories } from "@/app/_lib/shop"
import { getUrl } from "@/app/_lib/url"

export default async function sitemap() {
  const contents = await Promise.all([
    getContentsServices(),
    getContentsPages(),
  ])
  const entries = await Promise.all([
    getShopCategories(),
    getShopProducts(),
    getInstagramPosts(),
  ])

  return [
    "/",
    "/parduotuve",
    "/paslaugos",
    "/darbai",
    "/kontaktai",
    ...contents.flat().map(({ slug }) => `/${slug}`),
    ...entries.flat().map(({ path }) => path),
  ].map((path) => ({ url: getUrl(path) }))
}
