import { beforeEach, expect, test, vi } from "vitest"

import { sendShopOrderEmails } from "@/app/_lib/shop-order-email"

vi.mock("@/app/_lib/shop", () => ({
  SHOP_PATH: "/parduotuve",
  getShopProducts: async () => [
    {
      id: 1,
      path: "/parduotuve/korteles/vardo-kortele",
      images: [
        {
          files: [
            { url: "https://m.test/640.webp", width: 640 },
            { url: "https://m.test/320.webp", width: 320 },
          ],
        },
      ],
    },
  ],
}))

const order = {
  id: 3000,
  total: 20.5,
  buyer: {
    firstName: "Vardenė",
    lastName: "Pavardenė",
    email: "a@b.test",
    phone: "+37060000000",
  },
  payment: { method: "bank" },
  shipping: {
    method: "postLtTerminal",
    price: 4,
    address: "Maxima – Taikos pr. 1",
  },
  items: [
    {
      product: 1,
      title: "Vardo kortelė",
      price: 1.1,
      quantity: 15,
      info: [
        { title: "Spalvos", value: "Tekstas: Baltas" },
        { title: "Vardai", value: "Rusnė\nJonas" },
      ],
    },
  ],
}
const fetch = vi.fn()
const getAllSent = () =>
  fetch.mock.calls.map(([, { body }]) => JSON.parse(body))
const getToBuyer = () => getAllSent().find(({ templateId }) => templateId)
const getNotice = () => getAllSent().find(({ templateId }) => !templateId)

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_ORIGIN", "https://a.test")
  vi.stubEnv("BREVO_API_KEY", "key")
  vi.stubGlobal("fetch", fetch)
  fetch.mockReset()
  fetch.mockImplementation(async () => Response.json({}, { status: 201 }))
})

test("sends the buyer what the template shows", async () => {
  await sendShopOrderEmails(order)

  expect(getToBuyer()).toMatchObject({
    templateId: 1,
    to: [{ email: "a@b.test", name: "Vardenė Pavardenė" }],
    params: {
      orderId: 3000,
      paid: "no",
      orderTotal: "20.50",
      shippingMethod: "LP EXPRESS paštomatu",
      shippingAddress: "Maxima – Taikos pr. 1",
      shippingPrice: "4.00",
      products: [
        {
          title: "Vardo kortelė",
          url: "https://a.test/parduotuve/korteles/vardo-kortele/",
          image: "https://m.test/320.webp",
          price: "1.10",
          qty: 15,
          description: "Spalvos: Tekstas: Baltas • Vardai: Rusnė, Jonas",
        },
      ],
    },
  })
})

test("tells when the order is paid", async () => {
  await sendShopOrderEmails({
    ...order,
    payment: { method: "everypay", paidAt: "2027-01-02" },
  })
  expect(getToBuyer().params.paid).toBe("yes")
})

test("links to the shop when the product is gone", async () => {
  await sendShopOrderEmails({
    ...order,
    items: [{ ...order.items[0], product: 9, info: [] }],
  })
  expect(getToBuyer().params.products[0]).toMatchObject({
    title: "Vardo kortelė",
    url: "https://a.test/parduotuve/",
    image: "https://a.test/images/logo.png",
    description: "",
  })
})

test("tells us about the order", async () => {
  await sendShopOrderEmails(order)

  const { to, subject, textContent } = getNotice()
  expect(to).toEqual([
    { email: "info@underpress.lt" },
    { email: "dev@underpress.lt" },
  ])
  expect(subject).toBe("Naujas UnderPress užsakymas: #3000")
  expect(textContent.replaceAll("\u00a0", " "))
    .toBe(`Pirkėjas: Vardenė Pavardenė
El. paštas: a@b.test
Telefono nr.: +37060000000
Pristatymas: LP EXPRESS paštomatu (Maxima – Taikos pr. 1), 4.00 €
Apmokėjimas: Bankiniu pavedimu
Suma: 20.50 €

Peržiūrėti užsakymą: https://a.test/admin/collections/shop-orders/3000`)
})

test("gives an email the same key each time, for Brevo to send it once", async () => {
  await sendShopOrderEmails(order)
  await sendShopOrderEmails(order)
  await sendShopOrderEmails({ ...order, id: 3001 })

  const keys = getAllSent().map(({ headers }) => headers.idempotencyKey)
  expect(keys).toHaveLength(6)
  expect(new Set(keys).size).toBe(4)
  for (const key of keys)
    expect(key).toMatch(/^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/)
})

test("tells us even when the buyer’s email fails", async () => {
  const error = vi.spyOn(console, "error").mockImplementation(() => {})
  fetch.mockImplementation(async (_, { body }) =>
    Response.json({}, { status: JSON.parse(body).templateId ? 400 : 201 })
  )

  await sendShopOrderEmails(order)
  expect(getNotice()).toBeTruthy()
  expect(error).toHaveBeenCalledTimes(1)
})

test("doesn’t throw when it fails, nor log the buyer’s data", async () => {
  const error = vi.spyOn(console, "error").mockImplementation(() => {})
  fetch.mockImplementation(async () =>
    Response.json(
      { code: "invalid_parameter", message: "a@b.test is not valid" },
      { status: 400 }
    )
  )

  await sendShopOrderEmails(order)
  expect(error.mock.calls.flat().join(" ")).toContain("invalid_parameter")
  expect(error.mock.calls.flat().join(" ")).not.toContain("a@b.test")
})
