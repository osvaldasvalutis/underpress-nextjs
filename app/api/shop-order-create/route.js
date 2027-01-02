import { checkBotId } from "botid/server"

import { createEverypayPayment } from "@/app/_lib/everypay"
import { createShopOrder, ShopOrdersError } from "@/app/_lib/shop-orders"

async function isBot(input) {
  // people don't see this field, so only bots fill it in
  if (input?.website) return true

  try {
    return (await checkBotId()).isBot
  } catch (error) {
    // it only works on Vercel, and an outage there mustn't cost real orders.
    // Visitors can't cause this
    console.error("Order create, bot check:", error.message)
    return false
  }
}

export async function POST(request) {
  try {
    const input = await request.json()

    if (await isBot(input)) {
      console.warn("Order create: bot")
      return Response.json({ error: "Access denied" }, { status: 403 })
    }

    const order = await createShopOrder(input)
    const { id, total, buyer, payment } = order

    const redirectUrl =
      payment.method === "everypay"
        ? await createEverypayPayment({
            orderId: id,
            total,
            email: buyer.email,
          })
        : `/krepselis/statusas/?orderId=${id}&total=${total.toFixed(2)}&paymentMethod=bank`

    return Response.json({ redirectUrl })
  } catch (error) {
    if (error instanceof ShopOrdersError)
      return Response.json(
        { error: error.message, prices: error.prices },
        { status: 400 }
      )

    console.error("Order create:", error.message)
    return Response.json({ error: "Order not created" }, { status: 500 })
  }
}
