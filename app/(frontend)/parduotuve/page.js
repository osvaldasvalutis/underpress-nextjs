import JsonLd from "@/app/_components/json-ld"
import Layout from "@/app/_components/layout"
import PageHeader from "@/app/_components/page-header"
import ShopCategory from "@/app/_components/shop-category"
import ShopLayout from "@/app/_components/shop-layout"
import { getMeta } from "@/app/_lib/meta"
import { getShopProducts, getShopMenu, SHOP_PATH } from "@/app/_lib/shop"
import { getSchemaOrgBreadcrumbs } from "@/app/_lib/schema-org"
import style from "./page.module.css"

const MAX_IMAGES = 5

export const metadata = getMeta({
  title: "Parduotuvė",
  description:
    "Šventinė spauda: kvietimai, vardo kortelės, sėdėjimo planai ir kiti susiję gaminiai",
  path: SHOP_PATH,
})

export default async function ShopPage() {
  const [menu, products] = await Promise.all([getShopMenu(), getShopProducts()])

  return (
    <Layout>
      <JsonLd
        data={getSchemaOrgBreadcrumbs([
          { title: "Parduotuvė", path: SHOP_PATH },
        ])}
      />

      <PageHeader>Parduotuvė</PageHeader>

      <ShopLayout hasStickyCategories={true}>
        <div className={style.categories}>
          {menu.map((category, i) => (
            <ShopCategory
              key={category.id}
              category={category}
              images={products
                .filter(({ categoryIds }) => categoryIds.includes(category.id))
                .slice(0, MAX_IMAGES)
                .flatMap(({ images }) => images.slice(0, 1))}
              isOdd={i % 2 === 1}
            />
          ))}
        </div>
      </ShopLayout>
    </Layout>
  )
}
