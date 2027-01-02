import "server-only"
import { createHash } from "node:crypto"

import { getShopProducts, SHOP_PATH } from "./shop.js"
import { getShopShippingLabel } from "./shop-shipping.js"
import { getUrl } from "./url.js"

const TEMPLATE_ID = 1
// twice the size it's shown at
const IMAGE_WIDTH = 320

// Brevo takes only UUIDs, and refuses one it has got in the last 30 minutes
function getIdempotencyKey(orderId) {
  const hash = createHash("sha256")
    .update(`shop-order-${orderId}`)
    .digest("hex")
  return hash.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12}).*$/, "$1-$2-$3-$4-$5")
}

function getImageUrl(image) {
  const files = (image?.files || []).toSorted((a, b) => a.width - b.width)
  const file = files.find(({ width }) => width >= IMAGE_WIDTH) || files.at(-1)
  return file?.url || getUrl("/images/logo.png")
}

// the template shows it in one paragraph, where line breaks would get lost
const getDescription = (info) =>
  (info || [])
    .map(({ title, value }) => `${title}: ${value.replace(/\s*\n\s*/g, ", ")}`)
    .join(" • ")

// the names are those the template has in Brevo, which escapes the values
function getParams(order, products) {
  return {
    orderId: order.id,
    paid: order.payment.paidAt ? "yes" : "no",
    orderTotal: order.total.toFixed(2),
    shippingMethod: getShopShippingLabel(order.shipping.method),
    shippingAddress: order.shipping.address || "",
    shippingPrice: order.shipping.price.toFixed(2),
    products: order.items.map(
      ({ product: id, title, price, quantity, info }) => {
        // it may be gone from the shop since it was ordered
        const product = products.find((item) => item.id === id)

        return {
          title,
          url: getUrl(product?.path || SHOP_PATH),
          image: getImageUrl(product?.images[0]),
          price: price.toFixed(2),
          qty: quantity,
          description: getDescription(info),
        }
      }
    ),
  }
}

// never throws: the order is there whether the buyer gets the email or not
export async function sendShopOrderEmail(order) {
  try {
    const { firstName, lastName, email } = order.buyer

    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": process.env.BREVO_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        templateId: TEMPLATE_ID,
        to: [{ email, name: `${firstName} ${lastName}` }],
        params: getParams(order, await getShopProducts()),
        headers: { idempotencyKey: getIdempotencyKey(order.id) },
      }),
    })
    if (response.ok) return

    // only the code: the message may have the buyer's address in it
    const { code } = await response.json().catch(() => ({}))
    throw new Error(`Brevo: ${response.status} ${code}`)
  } catch (error) {
    console.error(`Order ${order.id}, email:`, error.message)
  }
}
