import "server-only"
import { randomUUID } from "node:crypto"

// https://support.every-pay.com/apidoc/main/

const ACCOUNT_NAME = "EUR3D1"

async function request(path, options) {
  const { EPAY_ORIGIN, EPAY_USERNAME, EPAY_SECRET } = process.env
  if (!EPAY_ORIGIN || !EPAY_USERNAME || !EPAY_SECRET)
    throw new Error("EveryPay: EPAY_* env vars are missing")

  const auth = Buffer.from(`${EPAY_USERNAME}:${EPAY_SECRET}`).toString("base64")
  const response = await fetch(`${EPAY_ORIGIN}/api/v4/payments/${path}`, {
    ...options,
    cache: "no-store",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
  })
  const data = await response.json().catch(() => null)

  if (!response.ok || data?.api_username !== EPAY_USERNAME)
    throw new Error(`EveryPay: ${data?.error?.message || response.status}`)

  return data
}

// returns the address to send the buyer to, where they choose the bank
export async function createEverypayPayment({ orderId, total, email }) {
  const origin =
    process.env.EPAY_TEST_NOTIFICATION_ORIGIN || process.env.NEXT_PUBLIC_ORIGIN

  const data = await request("oneoff", {
    method: "POST",
    body: JSON.stringify({
      api_username: process.env.EPAY_USERNAME,
      account_name: ACCOUNT_NAME,
      nonce: randomUUID(),
      timestamp: new Date().toISOString(),
      amount: total,
      order_reference: String(orderId),
      email,
      // EveryPay adds `payment_reference` to it
      customer_url: `${origin}/krepselis/statusas/`,
      locale: "lt",
      preferred_country: "LT",
    }),
  })

  if (!data.payment_link || data.order_reference !== String(orderId))
    throw new Error("EveryPay: no payment link")

  return data.payment_link
}

// the payment as EveryPay itself has it: anyone may have sent the reference, so
// nothing else that came with it is trusted
export async function fetchEverypayPayment(reference) {
  if (typeof reference !== "string" || !reference) return null

  const data = await request(
    `${encodeURIComponent(reference)}?${new URLSearchParams({
      api_username: process.env.EPAY_USERNAME,
    })}`
  )

  return {
    isPaid: data.payment_state === "settled",
    // the buyer has confirmed it, the bank hasn't yet
    isProcessing: data.payment_state === "sent_for_processing",
    orderId: Number(data.order_reference),
    amount: data.initial_amount,
    transactionId: data.payment_reference,
  }
}
