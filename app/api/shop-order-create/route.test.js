import { beforeEach, expect, test, vi } from "vitest"

import { POST } from "@/app/api/shop-order-create/route"

const mocks = vi.hoisted(() => ({
  checkBotId: vi.fn(),
  createShopOrder: vi.fn(),
}))
vi.mock("botid/server", () => ({ checkBotId: mocks.checkBotId }))
vi.mock("@/app/_lib/everypay", () => ({ createEverypayPayment: vi.fn() }))
vi.mock("@/app/_lib/shop-orders", () => ({
  createShopOrder: mocks.createShopOrder,
  ShopOrdersError: class extends Error {},
}))

const input = { items: [], website: "" }
const create = (body) =>
  POST(
    new Request("https://a.test/api/shop-order-create", {
      method: "POST",
      body: JSON.stringify(body),
    })
  )

beforeEach(() => {
  vi.resetAllMocks()
  vi.spyOn(console, "warn").mockImplementation(() => {})
  vi.spyOn(console, "error").mockImplementation(() => {})
  mocks.checkBotId.mockResolvedValue({ isBot: false })
  mocks.createShopOrder.mockResolvedValue({
    id: 3001,
    total: 20,
    buyer: {},
    payment: { method: "bank" },
  })
})

test("creates a person’s order", async () => {
  const response = await create(input)
  expect(response.status).toBe(200)
  expect((await response.json()).redirectUrl).toContain("orderId=3001")
  expect(mocks.createShopOrder).toHaveBeenCalledWith(input)
})

test("refuses who filled in the trap", async () => {
  expect((await create({ ...input, website: "spam" })).status).toBe(403)
  expect(mocks.createShopOrder).not.toHaveBeenCalled()
})

test("refuses who BotID says is a bot", async () => {
  mocks.checkBotId.mockResolvedValue({ isBot: true })
  expect((await create(input)).status).toBe(403)
  expect(mocks.createShopOrder).not.toHaveBeenCalled()
})

test("still takes orders when BotID fails", async () => {
  mocks.checkBotId.mockRejectedValue(new Error("No OIDC token"))
  expect((await create(input)).status).toBe(200)
  expect(mocks.createShopOrder).toHaveBeenCalled()
})
