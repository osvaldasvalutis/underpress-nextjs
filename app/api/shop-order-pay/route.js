import { fetchEverypayPayment } from "@/app/_lib/everypay"
import { markShopOrderPaid } from "@/app/_lib/shop-orders"

async function readReference(request) {
  const { searchParams } = new URL(request.url)
  if (searchParams.has("payment_reference"))
    return searchParams.get("payment_reference")

  const isJson = request.headers.get("content-type")?.includes("json")
  const body = isJson
    ? await request.json()
    : Object.fromEntries(await request.formData())
  return body?.payment_reference
}

// EveryPay calls it whenever a payment's status changes, at the address set in
// its portal. It repeats the call later unless it's answered with a success
export async function POST(request) {
  const reference = await readReference(request).catch(() => null)
  if (!reference)
    return Response.json({ error: "No payment reference" }, { status: 400 })

  try {
    const payment = await fetchEverypayPayment(reference)
    if (payment?.isPaid) await markShopOrderPaid(payment)
    return Response.json({ ok: true })
  } catch (error) {
    console.error("Order pay:", error.message)
    return Response.json({ error: "Not saved" }, { status: 500 })
  }
}

// the docs tell of the parameters in the address, but not of the method
export const GET = POST
