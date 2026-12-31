import { expect, test, vi } from "vitest"

import { getShopProducts, getShopMenu } from "@/app/_lib/shop"

const parents = [
  { id: 1, title: "Vardo kortelės", slug: "vardo-korteles" },
  { id: 2, title: "Meniu kortelės", slug: "meniu-korteles" },
]
const docs = {
  "shop-categories": [
    ...parents,
    { id: 3, title: "Forminės", slug: "formines", parent: parents[0] },
    { id: 4, title: "Forminės", slug: "formines", parent: parents[1] },
  ],
  "shop-products": [
    { id: 10, title: "Nica", slug: "nica", price: 1, category: { id: 3 } },
    { id: 11, title: "Siena", slug: "siena", price: 2, category: { id: 4 } },
    { id: 12, title: "Kita", slug: "kita", price: 3 },
  ],
}

vi.mock("@/app/_lib/payload", () => ({
  cachePayloadQuery: (query) => query,
  getPayloadInstance: () => ({
    find: async ({ collection }) => ({ docs: docs[collection] }),
  }),
}))

test("tells the categories of the same slug apart by their parents", async () => {
  expect((await getShopProducts()).map(({ path }) => path)).toEqual([
    "/parduotuve/vardo-korteles/formines/nica",
    "/parduotuve/meniu-korteles/formines/siena",
    "/parduotuve/kita",
  ])
})

test("makes a tree of the categories with products", async () => {
  docs["shop-products"].splice(1, 1)
  const menu = await getShopMenu()

  expect(menu).toHaveLength(1)
  expect(menu[0]).toMatchObject({ id: 1, count: 1, children: [{ id: 3 }] })
})
