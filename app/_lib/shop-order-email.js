import "server-only"
import { createHash } from "node:crypto"

import { configEmail, configEmailDev, configName } from "@/lib/config.mjs"
import { formatPrice } from "./format-price.js"
import { getShopProducts, SHOP_PATH } from "./shop.js"
import { shopPayments } from "./shop-payments.js"
import { getShopShippingLabel } from "./shop-shipping.js"
import { getUrl } from "./url.js"

const TEMPLATE_ID = 1
// twice the size it's shown at
const IMAGE_WIDTH = 320

// Brevo takes only UUIDs, and refuses one it has got in the last 30 minutes
function getIdempotencyKey(key) {
  const hash = createHash("sha256").update(key).digest("hex")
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

const getBuyerName = ({ firstName, lastName }) => `${firstName} ${lastName}`

// `key`: the same one for the same email
async function send(key, email) {
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": process.env.BREVO_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      ...email,
      headers: { idempotencyKey: getIdempotencyKey(key) },
    }),
  })
  if (response.ok) return

  // only the code: the message may have the buyer's address in it
  const { code } = await response.json().catch(() => ({}))
  throw new Error(`Brevo: ${response.status} ${code}`)
}

async function sendToBuyer(order) {
  await send(`shop-order-${order.id}`, {
    templateId: TEMPLATE_ID,
    to: [{ email: order.buyer.email, name: getBuyerName(order.buyer) }],
    params: getParams(order, await getShopProducts()),
  })
}

function getNoticeText({ id, buyer, shipping, payment, total }) {
  const address = shipping.address ? ` (${shipping.address})` : ""
  const { label } = shopPayments.find(({ value }) => value === payment.method)

  return [
    `Pirkėjas: ${getBuyerName(buyer)}`,
    `El. paštas: ${buyer.email}`,
    `Telefono nr.: ${buyer.phone}`,
    `Pristatymas: ${getShopShippingLabel(shipping.method)}${address}, ${formatPrice(shipping.price)}`,
    `Apmokėjimas: ${label}`,
    `Suma: ${formatPrice(total)}`,
    "",
    // without the slash `getUrl` adds: the admin's addresses have none
    `Peržiūrėti užsakymą: ${process.env.NEXT_PUBLIC_ORIGIN}/admin/collections/shop-orders/${id}`,
  ].join("\n")
}

async function sendNotice(order) {
  await send(`shop-order-${order.id}-notice`, {
    sender: { email: configEmail, name: configName },
    to: [{ email: configEmail }, { email: configEmailDev }],
    subject: `Naujas ${configName} užsakymas: #${order.id}`,
    textContent: getNoticeText(order),
  })
}

// to the buyer, and a notice to us. Never throws: the order is there whether
// they're sent or not, and one failing doesn't stop the other
export async function sendShopOrderEmails(order) {
  const results = await Promise.allSettled([
    sendToBuyer(order),
    sendNotice(order),
  ])

  results.forEach(({ reason }, i) => {
    if (reason)
      console.error(
        `Order ${order.id}, ${i ? "notice" : "buyer’s email"}:`,
        reason.message
      )
  })
}
