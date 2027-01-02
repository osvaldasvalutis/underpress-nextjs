// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"

import ShopCheckout from "@/app/_components/shop-checkout"
import { addShopCartItem, emptyShopCart } from "@/app/_lib/shop-cart"

const push = vi.hoisted(() => vi.fn())
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }))

const item = {
  productId: 1,
  title: "Vardo kortelė",
  path: "/parduotuve/a",
  price: 10,
  image: null,
  minQuantity: 1,
  quantity: 2,
  requiredInfo: [],
  info: {},
  oversized: false,
}
const type = (name, value) =>
  fireEvent.change(screen.getByRole("textbox", { name }), { target: { value } })
const choose = (name) => fireEvent.click(screen.getByRole("radio", { name }))
const submit = () =>
  fireEvent.click(screen.getByRole("button", { name: /užsakymą/ }))

function fill() {
  type(/Vardas/, "Vardenė")
  type(/Pavardė/, "Pavardenė")
  type(/El. paštas/, "a@example.com")
  type(/Telefono/, "+37060000000")
  choose("Atsiimsiu Klaipėdoje")
  choose("Bankiniu pavedimu")
  fireEvent.click(screen.getByRole("checkbox", { name: /taisyklėmis/ }))
}

beforeEach(() => {
  window.HTMLElement.prototype.scrollIntoView = vi.fn()
  push.mockReset()
  emptyShopCart()
})
afterEach(() => {
  cleanup()
})

test("points out what’s missing and sends nothing", async () => {
  const fetch = vi.fn()
  vi.stubGlobal("fetch", fetch)
  addShopCartItem(item)
  render(<ShopCheckout terminals={[]} />)
  submit()

  expect((await screen.findAllByText("Privalomas laukas")).length).toBe(6)
  expect(fetch).not.toHaveBeenCalled()
})

test("creates the order and goes to its page", async () => {
  const fetch = vi.fn(async () => Response.json({ redirectUrl: "/aciu/" }))
  vi.stubGlobal("fetch", fetch)
  addShopCartItem(item)
  render(<ShopCheckout terminals={[]} />)
  fill()
  submit()

  await waitFor(() => expect(push).toHaveBeenCalledWith("/aciu/"))
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toMatchObject({
    items: [{ productId: 1, quantity: 2, price: 10 }],
    invoice: null,
    shipping: { method: "pickup" },
    payment: { method: "bank" },
    terms: true,
    website: "",
  })
})

test("hides the trap for bots from people and sends what’s in it", async () => {
  const fetch = vi.fn(async () => Response.json({}, { status: 403 }))
  vi.stubGlobal("fetch", fetch)
  addShopCartItem(item)
  const { container } = render(<ShopCheckout terminals={[]} />)
  fill()

  const trap = container.querySelector("[name=website]")
  expect(screen.getAllByRole("textbox")).not.toContain(trap)
  expect(trap.tabIndex).toBe(-1)

  fireEvent.change(trap, { target: { value: "https://spam.test" } })
  submit()

  expect((await screen.findByRole("alert")).textContent).toContain("nepavyko")
  expect(JSON.parse(fetch.mock.calls[0][1].body).website).toBe(
    "https://spam.test"
  )
  expect(push).not.toHaveBeenCalled()
})

test("tells that paying online is coming soon and lets no order be made", () => {
  addShopCartItem(item)
  render(<ShopCheckout terminals={[]} />)
  fill()
  const button = screen.getByRole("button", { name: "Sukurti užsakymą" })
  expect(button.disabled).toBe(false)

  choose(/Internetine bankininkyste.*Jau greitai!/)
  expect(screen.getByText(/pasirinkite bankinį pavedimą/)).toBeTruthy()
  expect(screen.queryByRole("radio", { name: "SEB" })).toBeNull()
  expect(button.disabled).toBe(true)

  choose("Bankiniu pavedimu")
  expect(screen.queryByText(/pasirinkite bankinį pavedimą/)).toBeNull()
  expect(button.disabled).toBe(false)
})

test("updates the cart when its prices are outdated", async () => {
  vi.stubGlobal("fetch", async () =>
    Response.json({ prices: [{ productId: 1, price: 12 }] }, { status: 400 })
  )
  addShopCartItem(item)
  render(<ShopCheckout terminals={[]} />)
  fill()
  submit()

  expect((await screen.findByRole("alert")).textContent).toContain("kainos")
  expect(screen.getAllByText("24.00 €").length).toBeGreaterThan(0)
})

test("offers the bus only for oversized products", () => {
  addShopCartItem({ ...item, oversized: true })
  render(<ShopCheckout terminals={[]} />)
  expect(screen.getByRole("radio", { name: /Autobusų/ })).toBeTruthy()
  expect(screen.queryByRole("radio", { name: /paštomatu/ })).toBeNull()
})
