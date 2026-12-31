import { notFound } from "next/navigation"

import { getMeta } from "@/app/_lib/meta"
import { getShopProducts, getShopCategories, SHOP_PATH } from "@/app/_lib/shop"
import Category from "./category"
import Product from "./product"

// a category's or a product's: both are `/parduotuve/…` at any depth
async function findEntry(params) {
  const path = [SHOP_PATH, ...(await params).path].join("/")
  const [categories, products] = await Promise.all([
    getShopCategories(),
    getShopProducts(),
  ])

  const category = categories.find((c) => c.path === path)
  const product = !category && products.find((p) => p.path === path)
  if (!category && !product) notFound()

  return { category, product, categories, products }
}

export async function generateStaticParams() {
  const entries = await Promise.all([getShopCategories(), getShopProducts()])

  return entries.flat().map(({ path }) => ({
    path: path.slice(SHOP_PATH.length + 1).split("/"),
  }))
}

export async function generateMetadata({ params }) {
  const { category, product, categories } = await findEntry(params)

  if (product)
    return getMeta({
      title: product.title,
      description: product.description,
      path: product.path,
      image: product.images[0]?.files.at(-1).url,
    })

  const parent = categories.find(({ id }) => id === category.parentId)
  // „Forminės vardo kortelės“
  const title = [category.title, parent?.title.toLowerCase()]
    .filter(Boolean)
    .join(" ")

  return getMeta({
    title,
    description: category.description || title,
    path: category.path,
    image: category.image?.files.at(-1).url,
  })
}

export default async function ShopEntryPage({ params }) {
  const { category, product, categories, products } = await findEntry(params)

  if (product) return <Product product={product} categories={categories} />

  return (
    <Category
      category={category}
      parent={categories.find(({ id }) => id === category.parentId)}
      products={products.filter(({ categoryIds }) =>
        categoryIds.includes(category.id)
      )}
    />
  )
}
