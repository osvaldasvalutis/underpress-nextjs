import "server-only"
import { unstable_cache } from "next/cache"

const ORIGIN = "https://api-manosiuntos.post.lt"

async function request(path, init) {
  const response = await fetch(ORIGIN + path, {
    ...init,
    headers: { Accept: "application/json", ...init?.headers },
    cache: "no-store",
  })
  // the URL may have the password in it: never a part of the message
  if (!response.ok) throw new Error(`post.lt: HTTP ${response.status}`)
  return response.json()
}

// a failure throws, so it isn't what's cached for the day
export const getPostLtTerminals = unstable_cache(
  async () => {
    const auth = await request(
      `/oauth/token?${new URLSearchParams({
        grant_type: "password",
        username: process.env.POST_LT_USERNAME,
        password: process.env.POST_LT_PASSWORD,
        scope: "read write",
      })}`,
      { method: "POST" }
    )
    const terminals = await request("/api/v2/terminal?receiverCountryCode=LT", {
      headers: { Authorization: `Bearer ${auth.access_token}` },
    })
    if (!terminals.length) throw new Error("post.lt: no terminals")

    return terminals
      .map(({ id, name, city, address, postalCode }) => ({
        id: String(id),
        name,
        city,
        address,
        postcode: String(postalCode ?? ""),
      }))
      .sort((a, b) => a.city.localeCompare(b.city, "lt"))
  },
  ["post-lt-terminals"],
  { revalidate: 24 * 60 * 60 }
)
