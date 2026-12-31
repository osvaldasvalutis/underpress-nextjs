// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, test } from "vitest"

import ShopCart from "@/app/_components/shop-cart"
import {
  addShopCartItem,
  emptyShopCart,
  updateShopCartPrices,
} from "@/app/_lib/shop-cart"

const item = {
  productId: 1,
  title: "Vardo kortelė",
  path: "/parduotuve/a",
  price: 1.5,
  image: null,
  minQuantity: 2,
  quantity: 2,
  requiredInfo: [],
  info: {},
}

beforeEach(() => {
  emptyShopCart()
})
afterEach(() => {
  cleanup()
})

test("sums the items up as their quantity changes", () => {
  addShopCartItem(item)
  addShopCartItem({ ...item, productId: 2, title: "Meniu", price: 10 })
  render(<ShopCart />)
  expect(screen.getByText("23.00 €")).toBeTruthy()

  fireEvent.click(screen.getAllByRole("button", { name: "Padidinti kiekį" })[0])
  expect(screen.getByText("24.50 €")).toBeTruthy()
})

test("removes an item", () => {
  addShopCartItem(item)
  render(<ShopCart />)
  fireEvent.click(screen.getByRole("button", { name: "Pašalinti prekę" }))
  expect(screen.getByText(/Krepšelis tuščias/)).toBeTruthy()
})

test("takes new prices and drops what’s no longer sold", () => {
  addShopCartItem(item)
  addShopCartItem({ ...item, productId: 2, title: "Meniu" })
  render(<ShopCart />)
  act(() =>
    updateShopCartPrices([
      { productId: 1, price: 3 },
      { productId: 2, price: null },
    ])
  )

  expect(screen.queryByText("Meniu")).toBeNull()
  expect(screen.getAllByText("6.00 €")).toHaveLength(2)
})
