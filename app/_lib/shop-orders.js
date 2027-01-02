import { after } from "next/server"

import { patternEmail, patternPhone } from "./patterns.js"
import { getPayloadInstance } from "./payload.js"
import { sendShopOrderEmails } from "./shop-order-email.js"
import { shopPayments } from "./shop-payments.js"
import { getPostLtTerminals } from "./post-lt.js"
import { getShopProducts } from "./shop.js"
import {
  shopRequiredInfo,
  shopRequiredInfoPaperColors,
  shopRequiredInfoTextColors,
} from "./shop-required-info.js"
import {
  getShopShippingMethods,
  shopShippingBusStations,
} from "./shop-shipping.js"

const toCents = (price) => Math.round(price * 100)

const MAX_TEXT = 10000
const MAX_ITEMS = 100
const MAX_QUANTITY = 10000

// what the browser sent can't be ordered; `prices` when the cart is outdated
export class ShopOrdersError extends Error {
  constructor(message, prices) {
    super(message)
    this.prices = prices
  }
}

function readText(value, name, { required = true, max = 200 } = {}) {
  const text = typeof value === "string" ? value.trim() : ""
  if ((required && !text) || text.length > max)
    throw new ShopOrdersError(`Invalid ${name}`)
  return text
}

function readInfo(slug, value) {
  const { title } = shopRequiredInfo.find((info) => info.slug === slug)

  if (slug !== "colors")
    return { title, value: readText(value, slug, { max: MAX_TEXT }) }

  const text = shopRequiredInfoTextColors.find((c) => c.value === value?.text)
  const paper = shopRequiredInfoPaperColors.find(
    (c) => c.value === value?.paper
  )
  if (!text || !paper?.text.includes(text.value))
    throw new ShopOrdersError("Invalid colors")

  return { title, value: `Tekstas: ${text.label}; Popierius: ${paper.label}` }
}

function readItems(items, products) {
  if (!Array.isArray(items) || !items.length || items.length > MAX_ITEMS)
    throw new ShopOrdersError("Invalid items")

  return items.map(({ productId, quantity, info }) => {
    const product = products.find(({ id }) => id === productId)

    if (
      !Number.isInteger(quantity) ||
      quantity < product.minQuantity ||
      quantity > MAX_QUANTITY
    )
      throw new ShopOrdersError("Invalid quantity")

    return {
      product: product.id,
      title: product.title,
      quantity,
      price: product.price,
      info: product.requiredInfo.map((slug) => readInfo(slug, info?.[slug])),
    }
  })
}

async function readShipping(input, hasOversized) {
  const method = getShopShippingMethods(hasOversized).find(
    ({ value }) => value === input?.method
  )
  if (!method) throw new ShopOrdersError("Invalid shipping")

  const shipping = { method: method.value, price: method.price }

  if (method.value === "postLtTerminal") {
    const terminal = (await getPostLtTerminals()).find(
      ({ id }) => id === input.terminal
    )
    if (!terminal) throw new ShopOrdersError("Invalid terminal")
    shipping.address = `${terminal.name} – ${terminal.address}`
    shipping.city = terminal.city
    shipping.postcode = terminal.postcode
  }

  if (method.value === "bus") {
    const station = shopShippingBusStations.find(
      ({ value }) => value === input.bus
    )
    if (!station) throw new ShopOrdersError("Invalid bus station")
    shipping.address = station.label
  }

  return shipping
}

function readPayment(input) {
  const payment = shopPayments.find(({ value }) => value === input?.method)
  if (!payment || payment.isComingSoon)
    throw new ShopOrdersError("Invalid payment")

  return { method: payment.value }
}

// `input` is whatever the browser sent: everything is checked, and names and
// prices are the database's
export async function createShopOrder(input) {
  const products = await getShopProducts()

  if (!Array.isArray(input?.items)) throw new ShopOrdersError("Invalid items")

  // the cart lives in the visitor's browser, possibly since long ago
  const isOutdated = input.items.some(
    ({ productId, price }) =>
      products.find(({ id }) => id === productId)?.price !== price
  )
  if (isOutdated)
    throw new ShopOrdersError(
      "Outdated",
      input.items.map(({ productId }) => ({
        productId,
        price: products.find(({ id }) => id === productId)?.price ?? null,
      }))
    )

  const items = readItems(input.items, products)
  const hasOversized = items.some(
    (item) => products.find(({ id }) => id === item.product).oversized
  )
  const shipping = await readShipping(input.shipping, hasOversized)
  const payment = readPayment(input.payment)

  const buyer = {
    firstName: readText(input.buyer?.firstName, "first name"),
    lastName: readText(input.buyer?.lastName, "last name"),
    email: readText(input.buyer?.email, "email"),
    phone: readText(input.buyer?.phone, "phone"),
  }
  if (!patternEmail.test(buyer.email))
    throw new ShopOrdersError("Invalid email")
  if (!patternPhone.test(buyer.phone))
    throw new ShopOrdersError("Invalid phone")
  if (input.terms !== true) throw new ShopOrdersError("Terms not accepted")

  const invoice = input.invoice && {
    company: readText(input.invoice.company, "company"),
    code: readText(input.invoice.code, "company code"),
    address: readText(input.invoice.address, "company address"),
    vat: readText(input.invoice.vat, "company VAT", { required: false }),
  }

  const cents = items.reduce(
    (sum, { price, quantity }) => sum + toCents(price) * quantity,
    toCents(shipping.price)
  )

  const payload = await getPayloadInstance()

  const order = await payload.create({
    collection: "shop-orders",
    overrideAccess: true,
    depth: 0,
    data: {
      status: payment.method === "bank" ? "awaiting-transfer" : "pending",
      buyer,
      invoice: invoice || undefined,
      items,
      shipping,
      payment,
      total: cents / 100,
    },
  })

  // the other payments' buyers get it once they've paid
  if (payment.method === "bank") after(() => sendShopOrderEmails(order))

  return order
}

// takes what `fetchEverypayPayment` returned. EveryPay repeats its notice and the
// buyer's browser asks for the same, so it may well be paid already
export async function markShopOrderPaid({
  orderId: id,
  amount,
  transactionId,
}) {
  const payload = await getPayloadInstance()
  const order = await payload.findByID({
    collection: "shop-orders",
    id,
    depth: 0,
    overrideAccess: true,
  })

  if (order.payment.paidAt) return

  if (amount && toCents(amount) !== toCents(order.total))
    throw new Error(`Order ${id}: paid another amount`)

  const paidOrder = await payload.update({
    collection: "shop-orders",
    id,
    depth: 0,
    overrideAccess: true,
    data: {
      status: "processing",
      payment: {
        ...order.payment,
        transactionId,
        paidAt: new Date().toISOString(),
      },
    },
  })

  after(() => sendShopOrderEmails(paidOrder))
}
