import ShopCheckout from "@/app/_components/shop-checkout"
import Layout from "@/app/_components/layout"
import Link from "@/app/_components/link"
import PageHeader from "@/app/_components/page-header"
import { getMeta } from "@/app/_lib/meta"
import { getPostLtTerminals } from "@/app/_lib/post-lt"

export const metadata = getMeta({
  title: "Pristatymas",
  path: "/krepselis/pristatymas",
  noIndex: true,
})

export default async function CheckoutPage() {
  const terminals = await getPostLtTerminals()

  return (
    <Layout hasCartButton={false}>
      <PageHeader prefix={<Link href="/krepselis">Krepšelis</Link>}>
        Pristatymas
      </PageHeader>

      <ShopCheckout
        terminals={terminals.map(({ id, city, name, address }) => ({
          value: id,
          label: `${city} – ${name} (${address})`,
        }))}
      />
    </Layout>
  )
}
