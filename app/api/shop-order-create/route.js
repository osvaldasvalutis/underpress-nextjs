import { createEverypayPayment } from "@/app/_lib/everypay"
import { createShopOrder, ShopOrdersError } from "@/app/_lib/shop-orders"

export async function POST(request) {
  try {
    const order = await createShopOrder(await request.json())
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
