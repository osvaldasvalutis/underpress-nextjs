import JsonLd from "@/app/_components/json-ld"
import Layout from "@/app/_components/layout"
import Link from "@/app/_components/link"
import PageHeader from "@/app/_components/page-header"
import RichText from "@/app/_components/rich-text"
import ShopLayout from "@/app/_components/shop-layout"
import ShopProducts from "@/app/_components/shop-products"
import { SHOP_PATH } from "@/app/_lib/shop"
import { getSchemaOrgBreadcrumbs } from "@/app/_lib/schema-org"
import style from "./category.module.css"

export default function Category({ category, parent, products }) {
  const shop = { title: "Parduotuvė", path: SHOP_PATH }
  const back = parent || shop

  return (
    <Layout>
      <JsonLd
        data={getSchemaOrgBreadcrumbs([shop, parent, category].filter(Boolean))}
      />

      <PageHeader prefix={<Link href={back.path}>{back.title}</Link>}>
        {category.title}
      </PageHeader>

      <ShopLayout activeCategoryId={category.id} hasStickyCategories={true}>
        <ShopProducts products={products} />

        {category.description && (
          <RichText html={category.description} className={style.description} />
        )}
      </ShopLayout>
    </Layout>
  )
}
