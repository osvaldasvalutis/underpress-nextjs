// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, test } from "vitest"

import ShopProductForm from "@/app/_components/shop-product-form"
import { emptyShopCart } from "@/app/_lib/shop-cart"

const product = {
  id: 1,
  title: "Vardo kortelė",
  path: "/parduotuve/a",
  price: 1,
  image: null,
  minQuantity: 15,
  requiredInfo: [],
  oversized: false,
}
const getCart = () => JSON.parse(window.localStorage.getItem("cart")) || []
const click = (name) => fireEvent.click(screen.getByRole("button", { name }))

beforeEach(() => {
  emptyShopCart()
})
afterEach(() => {
  cleanup()
})

test("adds the minimum quantity, and the same product to it", () => {
  render(<ShopProductForm product={product} />)
  click("Į krepšelį")
  expect(getCart()).toMatchObject([{ productId: 1, quantity: 15 }])

  click("Padidinti kiekį")
  click("Pridėta!")
  expect(getCart()).toMatchObject([{ quantity: 31 }])
})

test("doesn’t go below the minimum quantity", () => {
  render(<ShopProductForm product={product} />)
  const input = screen.getByRole("textbox", { name: "Kiekis" })
  fireEvent.change(input, { target: { value: "3" } })
  fireEvent.blur(input)
  expect(input.value).toBe("15")
})

test("asks for the required information before adding", () => {
  render(<ShopProductForm product={{ ...product, requiredInfo: ["colors"] }} />)
  click("Į krepšelį")

  expect(screen.getByRole("alert").textContent).toContain("papildomą")
  expect(getCart()).toEqual([])

  fireEvent.click(screen.getByRole("radio", { name: "Vanilė" }))
  click("Į krepšelį")
  expect(getCart()).toMatchObject([
    { info: { colors: { text: "1", paper: "iAndNSK40h" } } },
  ])
})
