import { initBotId } from "botid/client/core"

// Vercel BotID: an invisible challenge, its result goes along with these
// requests. The route has to verify it with `checkBotId()`
initBotId({ protect: [{ path: "/api/shop-order-create", method: "POST" }] })
