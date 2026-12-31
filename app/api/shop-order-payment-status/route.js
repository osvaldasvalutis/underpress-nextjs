import { fetchEverypayPayment } from "@/app/_lib/everypay"
import { markShopOrderPaid } from "@/app/_lib/shop-orders"

// `status`: `paid`, `processing` or `failed`, none when it couldn't be found out
export async function POST(request) {
  const body = await request.json().catch(() => null)

  let payment = null
  try {
    payment = await fetchEverypayPayment(body?.reference)
    // in case EveryPay's own call to `/api/shop-order-pay` failed or is late
    if (payment?.isPaid) await markShopOrderPaid(payment)
  } catch (error) {
    console.error("Order payment status:", error.message)
    if (!payment) return Response.json({ error: "Unknown" }, { status: 502 })
  }

  if (payment?.isPaid) return Response.json({ status: "paid" })
  if (payment?.isProcessing) return Response.json({ status: "processing" })
  return Response.json({ status: "failed" })
}
