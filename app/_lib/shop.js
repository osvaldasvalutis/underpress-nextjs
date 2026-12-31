import { getImageData } from "./image-data.js"
import { renderMarkdown } from "./markdown.js"
import { cachePayloadQuery, getPayloadInstance } from "./payload.js"

export const SHOP_PATH = "/parduotuve"

const query = cachePayloadQuery(
  async () => {
    const payload = await getPayloadInstance()
    const common = { overrideAccess: true, pagination: false, depth: 1 }

    const [products, categories] = await Promise.all([
      payload.find({
        ...common,
        collection: "shop-products",
        where: { _status: { equals: "published" } },
        sort: "-createdAt",
      }),
      payload.find({
        ...common,
        collection: "shop-categories",
        sort: "title",
      }),
    ])

    const getPath = ({ parent, slug }) =>
      [SHOP_PATH, parent?.slug, slug].filter(Boolean).join("/")

    const mappedCategories = categories.docs.map((category) => ({
      id: category.id,
      title: category.title,
      path: getPath(category),
      parentId: category.parent?.id || null,
      image: getImageData(category.image),
      description: renderMarkdown(category.description),
      disclaimer: renderMarkdown(category.disclaimer),
    }))

    const mappedProducts = products.docs.map((product) => {
      const categoryId = product.category?.id
      const category = mappedCategories.find(({ id }) => id === categoryId)

      return {
        id: product.id,
        title: product.title,
        path: `${category?.path || SHOP_PATH}/${product.slug}`,
        categoryIds: [category?.parentId, category?.id].filter(Boolean),
        price: product.price,
        minQuantity: product.minQuantity,
        images: (product.images || []).map(getImageData).filter(Boolean),
        description: renderMarkdown(product.description),
        requiredInfo: product.requiredInfo || [],
        oversized: Boolean(product.oversized),
      }
    })

    return {
      products: mappedProducts,
      categories: mappedCategories.map((category) => ({
        ...category,
        count: mappedProducts.filter(({ categoryIds }) =>
          categoryIds.includes(category.id)
        ).length,
      })),
    }
  },
  "shop",
  "shop"
)

export const getShopProducts = async () => (await query()).products

export const getShopCategories = async () => (await query()).categories

// the ones with products in them, as a tree
export async function getShopMenu() {
  const categories = (await getShopCategories()).filter(({ count }) => count)

  return categories
    .filter(({ parentId }) => !parentId)
    .map((category) => ({
      ...category,
      children: categories.filter(({ parentId }) => parentId === category.id),
    }))
}
