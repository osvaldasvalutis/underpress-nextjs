import { beforeEach, expect, test, vi } from "vitest"

import {
  createEverypayPayment,
  fetchEverypayPayment,
} from "@/app/_lib/everypay"

const PAID = {
  api_username: "user",
  order_reference: "3001",
  payment_reference: "ref",
  payment_state: "settled",
  initial_amount: 19.1,
}
const respond = (data, init) => {
  const fetch = vi.fn(async () => Response.json(data, init))
  vi.stubGlobal("fetch", fetch)
  return fetch
}

beforeEach(() => {
  vi.stubEnv("EPAY_ORIGIN", "https://pay.test")
  vi.stubEnv("EPAY_USERNAME", "user")
  vi.stubEnv("EPAY_SECRET", "secret")
  vi.stubEnv("EPAY_TEST_NOTIFICATION_ORIGIN", "")
  vi.stubEnv("NEXT_PUBLIC_ORIGIN", "https://a.test")
})

const order = { orderId: 3001, total: 19.1, email: "a@example.com" }

test("returns where to pay for the order", async () => {
  const fetch = respond({ ...PAID, payment_link: "https://pay.test/link" })
  expect(await createEverypayPayment(order)).toBe("https://pay.test/link")

  const [url, { body, headers }] = fetch.mock.calls[0]
  expect(url).toBe("https://pay.test/api/v4/payments/oneoff")
  expect(headers.Authorization).toBe(`Basic ${btoa("user:secret")}`)
  expect(JSON.parse(body)).toMatchObject({
    amount: 19.1,
    order_reference: "3001",
    customer_url: "https://a.test/krepselis/statusas/",
  })
})

test("throws when EveryPay refuses to make a payment", async () => {
  respond({ error: { message: "Invalid amount" } }, { status: 422 })
  await expect(createEverypayPayment(order)).rejects.toThrow("Invalid amount")
})

test("asks EveryPay itself about a payment", async () => {
  const fetch = respond(PAID)
  expect(await fetchEverypayPayment("ref/../x")).toEqual({
    isPaid: true,
    isProcessing: false,
    orderId: 3001,
    amount: 19.1,
    transactionId: "ref",
  })
  expect(fetch.mock.calls[0][0]).toBe(
    "https://pay.test/api/v4/payments/ref%2F..%2Fx?api_username=user"
  )
})

test.each(["initial", "failed", "abandoned", "sent_for_processing"])(
  "doesn’t take a payment that’s %s for a paid one",
  async (payment_state) => {
    respond({ ...PAID, payment_state })
    expect(await fetchEverypayPayment("ref")).toMatchObject({
      isPaid: false,
      isProcessing: payment_state === "sent_for_processing",
    })
  }
)

test("throws when the payment isn’t of this account", async () => {
  respond({ ...PAID, api_username: "other" })
  await expect(fetchEverypayPayment("ref")).rejects.toThrow("EveryPay")
})
