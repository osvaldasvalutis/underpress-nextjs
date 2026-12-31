// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"

import ShopOrderStatus from "@/app/_components/shop-order-status"
import { addShopCartItem, emptyShopCart } from "@/app/_lib/shop-cart"

let query = ""
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(query),
}))

const getCart = () => JSON.parse(window.localStorage.getItem("cart"))

beforeEach(() => {
  emptyShopCart()
  addShopCartItem({ productId: 1, price: 1, quantity: 1, requiredInfo: [] })
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

test("shows where to transfer the money and empties the cart", () => {
  query = "orderId=3000&total=20.50&paymentMethod=bank"
  render(<ShopOrderStatus />)
  expect(screen.getByRole("heading", { name: "Ačiū" })).toBeTruthy()
  expect(screen.getByText("UnderPress 3000")).toBeTruthy()
  expect(getCart()).toEqual([])
})

test("empties the cart once the payment is confirmed", async () => {
  query = "payment_reference=abc&order_reference=3000"
  vi.stubGlobal("fetch", async () => Response.json({ status: "paid" }))
  render(<ShopOrderStatus />)
  expect(await screen.findByRole("heading", { name: "Ačiū" })).toBeTruthy()
  expect(getCart()).toEqual([])
})

// each check gets the next status, the last one repeats
const stubStatuses = (...statuses) => {
  const fetch = vi.fn(async () => {
    const status = statuses.length > 1 ? statuses.shift() : statuses[0]
    if (!status) throw new Error("offline")
    return Response.json({ status })
  })
  vi.stubGlobal("fetch", fetch)
  return fetch
}
const pass = (time) => act(() => vi.advanceTimersByTimeAsync(time))

test("keeps loading until the bank confirms the payment", async () => {
  vi.useFakeTimers()
  query = "payment_reference=abc&order_reference=3000"
  const fetch = stubStatuses("processing", undefined, "processing", "paid")
  render(<ShopOrderStatus />)

  await pass(2500)
  expect(screen.getByRole("heading", { name: "Luktelkite…" })).toBeTruthy()
  expect(getCart()).toHaveLength(1)

  await pass(1000)
  expect(screen.getByRole("heading", { name: "Ačiū" })).toBeTruthy()
  expect(screen.queryByText(/Laukiame banko/)).toBeNull()
  expect(getCart()).toEqual([])

  await pass(5000)
  expect(fetch).toHaveBeenCalledTimes(4)
})

test("tells when the bank turns the payment down after all", async () => {
  vi.useFakeTimers()
  query = "payment_reference=abc&order_reference=3000"
  stubStatuses("processing", "failed")
  render(<ShopOrderStatus />)
  await pass(1500)
  expect(
    screen.getByRole("heading", { name: "Apmokėjimas nepavyko" })
  ).toBeTruthy()
  expect(getCart()).toHaveLength(1)
})

test("stops waiting for a bank that takes long", async () => {
  vi.useFakeTimers()
  query = "payment_reference=abc&order_reference=3000"
  const fetch = stubStatuses("processing")
  render(<ShopOrderStatus />)
  await pass(31_000)
  expect(screen.getByText(/Laukiame banko patvirtinimo/)).toBeTruthy()
  expect(getCart()).toEqual([])

  const { length } = fetch.mock.calls
  await pass(10_000)
  expect(fetch).toHaveBeenCalledTimes(length)
})

test("stops checking once the page is left", async () => {
  vi.useFakeTimers()
  query = "payment_reference=abc&order_reference=3000"
  const fetch = stubStatuses("processing")
  const { unmount } = render(<ShopOrderStatus />)
  await pass(500)
  unmount()
  await pass(5000)
  expect(fetch).toHaveBeenCalledTimes(1)
})

test("keeps the cart when the payment failed", async () => {
  query = "payment_reference=abc&order_reference=3000"
  vi.stubGlobal("fetch", async () => Response.json({ status: "failed" }))
  render(<ShopOrderStatus />)
  expect(
    await screen.findByRole("heading", { name: "Apmokėjimas nepavyko" })
  ).toBeTruthy()
  expect(getCart()).toHaveLength(1)
})
