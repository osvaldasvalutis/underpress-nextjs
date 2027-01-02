import { beforeEach, expect, test, vi } from "vitest"

import { createShopOrder, markShopOrderPaid } from "@/app/_lib/shop-orders"

const payload = vi.hoisted(() => ({
  create: vi.fn(),
  update: vi.fn(),
  findByID: vi.fn(),
}))

const sendShopOrderEmails = vi.hoisted(() => vi.fn())
vi.mock("next/server", () => ({ after: (callback) => callback() }))
vi.mock("@/app/_lib/shop-order-email", () => ({ sendShopOrderEmails }))

vi.mock("@/app/_lib/payload", () => ({ getPayloadInstance: () => payload }))
vi.mock("@/app/_lib/shop", () => ({
  getShopProducts: async () => [
    {
      id: 1,
      title: "Vardo kortelė",
      price: 1.1,
      minQuantity: 15,
      requiredInfo: ["colors", "names"],
      oversized: false,
    },
    {
      id: 2,
      title: "Lentelė",
      price: 45,
      minQuantity: 1,
      requiredInfo: [],
      oversized: true,
    },
  ],
}))
vi.mock("@/app/_lib/post-lt", () => ({
  getPostLtTerminals: async () => [
    {
      id: "t1",
      name: "Maxima",
      address: "Taikos pr. 1",
      city: "Klaipėda",
      postcode: "91234",
    },
  ],
}))

vi.mock("@/app/_lib/shop-payments", () => ({
  shopPayments: [
    { value: "everypay" },
    { value: "bank" },
    { value: "later", isComingSoon: true },
  ],
}))

const card = {
  productId: 1,
  quantity: 15,
  price: 1.1,
  info: { colors: { text: "1", paper: "4aSoNGBgVO" }, names: "Rusnė, Jonas" },
}
const board = { productId: 2, quantity: 1, price: 45, info: {} }
const input = {
  items: [card],
  buyer: {
    firstName: " Vardenė ",
    lastName: "Pavardenė",
    email: "a@example.com",
    phone: "+37060000000",
  },
  shipping: { method: "postLtTerminal", terminal: "t1" },
  payment: { method: "everypay" },
  terms: true,
}
const getCreated = () => payload.create.mock.calls[0][0].data

beforeEach(() => {
  vi.resetAllMocks()
  payload.create.mockImplementation(async ({ data }) => ({ id: 3000, ...data }))
})

test("creates an order with the database’s titles and prices", async () => {
  await createShopOrder(input)

  expect(getCreated()).toMatchObject({
    status: "pending",
    buyer: { firstName: "Vardenė" },
    items: [
      {
        product: 1,
        title: "Vardo kortelė",
        price: 1.1,
        info: [
          {
            title: "Spalvos",
            value:
              "Tekstas: Juodas arba spalvotas tekstas; Popierius: Sniego balta",
          },
          { title: "Vardai", value: "Rusnė, Jonas" },
        ],
      },
    ],
    shipping: { price: 4, city: "Klaipėda" },
    total: 20.5,
  })
  // not until it's paid
  expect(sendShopOrderEmails).not.toHaveBeenCalled()
})

test("waits for the transfer when paying by bank", async () => {
  await createShopOrder({ ...input, payment: { method: "bank" } })
  expect(getCreated().status).toBe("awaiting-transfer")
  expect(sendShopOrderEmails).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({ id: 3000, total: 20.5 })
  )
})

test("gives the current prices when the cart’s are outdated", async () => {
  await expect(
    createShopOrder({
      ...input,
      items: [
        { ...card, price: 0.01 },
        { ...board, productId: 9 },
      ],
    })
  ).rejects.toMatchObject({
    prices: [
      { productId: 1, price: 1.1 },
      { productId: 9, price: null },
    ],
  })
  expect(payload.create).not.toHaveBeenCalled()
})

test("sends oversized products by bus only", async () => {
  const items = [board]
  await expect(createShopOrder({ ...input, items })).rejects.toThrow("shipping")

  await createShopOrder({
    ...input,
    items,
    shipping: { method: "bus", bus: "vilnius" },
  })
  expect(getCreated()).toMatchObject({ total: 54, shipping: { price: 9 } })
})

test.each([
  ["no items", { items: [] }],
  ["less than the minimum", { items: [{ ...card, quantity: 14 }] }],
  ["a fractional quantity", { items: [{ ...card, quantity: 15.5 }] }],
  ["a negative quantity", { items: [{ ...board, quantity: -1 }] }],
  ["missing information", { items: [{ ...card, info: {} }] }],
  [
    "a text color unreadable on the paper",
    {
      items: [
        {
          ...card,
          info: { ...card.info, colors: { text: "2", paper: "4aSoNGBgVO" } },
        },
      ],
    },
  ],
  ["an unknown terminal", { shipping: { method: "postLtTerminal" } }],
  ["an unknown payment", { payment: { method: "x" } }],
  ["a payment that’s coming soon", { payment: { method: "later" } }],
  ["a wrong email", { buyer: { ...input.buyer, email: "a" } }],
  ["terms not accepted", { terms: false }],
])("rejects %s", async (_, changes) => {
  await expect(createShopOrder({ ...input, ...changes })).rejects.toThrow()
  expect(payload.create).not.toHaveBeenCalled()
})

const paid = { orderId: 3000, amount: 20.5, transactionId: "t" }

test("marks an order paid and emails the buyer", async () => {
  const paidOrder = { id: 3000, payment: { paidAt: "x" } }
  payload.findByID.mockResolvedValue({ total: 20.5, payment: {} })
  payload.update.mockResolvedValue(paidOrder)
  await markShopOrderPaid(paid)

  expect(payload.update.mock.calls[0][0]).toMatchObject({
    id: 3000,
    data: { status: "processing", payment: { transactionId: "t" } },
  })
  expect(sendShopOrderEmails).toHaveBeenCalledExactlyOnceWith(paidOrder)
})

test("does nothing when EveryPay repeats itself", async () => {
  payload.findByID.mockResolvedValue({ total: 20.5, payment: { paidAt: "x" } })
  await markShopOrderPaid(paid)
  expect(payload.update).not.toHaveBeenCalled()
  expect(sendShopOrderEmails).not.toHaveBeenCalled()
})

test("refuses a payment of another amount", async () => {
  payload.findByID.mockResolvedValue({ total: 99, payment: {} })
  await expect(markShopOrderPaid(paid)).rejects.toThrow("another amount")
  expect(payload.update).not.toHaveBeenCalled()
  expect(sendShopOrderEmails).not.toHaveBeenCalled()
})
