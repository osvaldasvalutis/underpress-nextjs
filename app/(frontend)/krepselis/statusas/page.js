import { Suspense } from "react"

import Layout from "@/app/_components/layout"
import ShopOrderStatus from "@/app/_components/shop-order-status"
import PageHeader from "@/app/_components/page-header"
import { getMeta } from "@/app/_lib/meta"

export const metadata = getMeta({
  title: "Ačiū",
  path: "/krepselis/statusas",
  noIndex: true,
})

export default function OrderStatusPage() {
  return (
    <Layout hasCartButton={false}>
      <Suspense fallback={<PageHeader>Luktelkite…</PageHeader>}>
        <ShopOrderStatus />
      </Suspense>
    </Layout>
  )
}
