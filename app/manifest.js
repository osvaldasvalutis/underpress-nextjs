import { configName } from "@/lib/config.mjs"

export default function manifest() {
  return {
    lang: "lt",
    name: configName,
    short_name: configName,
    description: "Šventinė spauda, grafinis dizainas, spaustuvė Klaipėdoje.",
    start_url: "/",
    display: "standalone",
    theme_color: "#fffd00",
    background_color: "#fff",
    icons: [{ src: "/images/icon.png", sizes: "512x512", type: "image/png" }],
  }
}
