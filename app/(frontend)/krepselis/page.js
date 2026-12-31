import ShopCart from "@/app/_components/shop-cart"
import Layout from "@/app/_components/layout"
import Link from "@/app/_components/link"
import PageHeader from "@/app/_components/page-header"
import { getMeta } from "@/app/_lib/meta"

export const metadata = getMeta({
  title: "Krepšelis",
  path: "/krepselis",
  noIndex: true,
})

export default function CartPage() {
  return (
    <Layout hasCartButton={false}>
      <PageHeader prefix={<Link href="/parduotuve">Parduotuvė</Link>}>
        Krepšelis
      </PageHeader>

      <ShopCart />
    </Layout>
  )
}
