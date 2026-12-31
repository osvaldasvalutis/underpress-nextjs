import { useSyncExternalStore } from "react"

const STORAGE_KEY = "cart"
const NUDGE_DURATION = 1000

const INITIAL = { items: [], isReady: false, isNudged: false }

let state = INITIAL
const listeners = new Set()

function load() {
  try {
    const items = JSON.parse(window.localStorage.getItem(STORAGE_KEY))
    return Array.isArray(items) ? items : []
  } catch {
    return []
  }
}

function getState() {
  if (!state.isReady) state = { ...state, items: load(), isReady: true }
  return state
}

function setState(changes) {
  state = { ...getState(), ...changes }
  listeners.forEach((listener) => listener())
}

function setItems(items) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch {
    // no storage (private mode, it's full): the cart lasts until a reload
  }
  setState({ items })
}

// the cart was changed in another tab
function handleStorage({ key }) {
  if (key === STORAGE_KEY || key === null) setState({ items: load() })
}

function subscribe(listener) {
  if (!listeners.size) window.addEventListener("storage", handleStorage)
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
    if (!listeners.size) window.removeEventListener("storage", handleStorage)
  }
}

// `isReady` is false on the server and while hydrating, when it isn't known
// yet what's in the cart
export function useShopCart() {
  const { items, isReady, isNudged } = useSyncExternalStore(
    subscribe,
    getState,
    () => INITIAL
  )

  return {
    items,
    isReady,
    isNudged,
    count: items.reduce((sum, { quantity }) => sum + quantity, 0),
    total: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
  }
}

// the same product again adds to its quantity, unless the buyer has to tell
// something about it: then each one is its own
export function addShopCartItem(item) {
  const { items } = getState()
  const existing =
    !item.requiredInfo.length &&
    items.find(({ productId }) => productId === item.productId)

  if (existing) {
    updateShopCartItem(existing.id, {
      ...item,
      quantity: existing.quantity + item.quantity,
    })
    return
  }

  setItems([...items, { ...item, id: window.crypto.randomUUID() }])
  setState({ isNudged: true })
  window.setTimeout(() => setState({ isNudged: false }), NUDGE_DURATION)
}

export function updateShopCartItem(id, changes) {
  setItems(
    getState().items.map((item) =>
      item.id === id ? { ...item, ...changes } : item
    )
  )
}

export function removeShopCartItem(id) {
  setItems(getState().items.filter((item) => item.id !== id))
}

export function emptyShopCart() {
  if (getState().items.length) setItems([])
}

// `prices`: `[{ productId, price }]`, no price: the product is gone
export function updateShopCartPrices(prices) {
  setItems(
    getState().items.flatMap((item) => {
      const price = prices.find((p) => p.productId === item.productId)?.price
      return typeof price === "number" ? [{ ...item, price }] : []
    })
  )
}
