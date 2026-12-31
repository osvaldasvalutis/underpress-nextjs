import { beforeEach, expect, test, vi } from "vitest"

import { GET, POST } from "@/app/api/shop-order-pay/route"

const mocks = vi.hoisted(() => ({
  fetchEverypayPayment: vi.fn(),
  markShopOrderPaid: vi.fn(),
}))
vi.mock("@/app/_lib/everypay", () => ({
  fetchEverypayPayment: mocks.fetchEverypayPayment,
}))
vi.mock("@/app/_lib/shop-orders", () => ({
  markShopOrderPaid: mocks.markShopOrderPaid,
}))

const URL = "https://a.test/api/shop-order-pay"
const paid = { isPaid: true, orderId: 3001 }

beforeEach(() => {
  vi.resetAllMocks()
  mocks.fetchEverypayPayment.mockResolvedValue(paid)
})

test.each([
  ["the address", () => GET(new Request(`${URL}?payment_reference=ref`))],
  [
    "JSON",
    () =>
      POST(
        new Request(URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ payment_reference: "ref" }),
        })
      ),
  ],
  [
    "a form",
    () =>
      POST(
        new Request(URL, {
          method: "POST",
          body: new URLSearchParams({ payment_reference: "ref" }),
        })
      ),
  ],
])("marks the order paid by a reference in %s", async (_, call) => {
  expect((await call()).status).toBe(200)
  expect(mocks.fetchEverypayPayment).toHaveBeenCalledWith("ref")
  expect(mocks.markShopOrderPaid).toHaveBeenCalledWith(paid)
})

test("leaves the order alone when it isn’t paid", async () => {
  mocks.fetchEverypayPayment.mockResolvedValue({ ...paid, isPaid: false })
  const response = await GET(new Request(`${URL}?payment_reference=ref`))
  expect(response.status).toBe(200)
  expect(mocks.markShopOrderPaid).not.toHaveBeenCalled()
})

test("lets EveryPay try again when it couldn’t be saved", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {})
  mocks.markShopOrderPaid.mockRejectedValue(new Error("no"))
  const response = await GET(new Request(`${URL}?payment_reference=ref`))
  expect(response.status).toBe(500)
})

test("refuses a call without a reference", async () => {
  expect((await GET(new Request(URL))).status).toBe(400)
})
