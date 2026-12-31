import { copyFileSync, mkdirSync } from "node:fs"
import { fileURLToPath } from "node:url"

// maplibre-gl's worker is an ESM file that imports a sibling chunk via a
// relative path ("./maplibre-gl-shared.mjs"). Turbopack's "asset" module type
// copies files byte-for-byte without rewriting that reference to the
// content-hashed output filename, so the worker 404s on its own dependency
// when served straight out of ".next". Copying both files to "public/" at a
// stable, unhashed path sidesteps that. This runs on every "yarn install" so
// it stays in sync with the installed maplibre-gl version.

const dest = fileURLToPath(new URL("../public/maplibre/", import.meta.url))
mkdirSync(dest, { recursive: true })

for (const file of ["maplibre-gl-worker.mjs", "maplibre-gl-shared.mjs"]) {
  copyFileSync(
    fileURLToPath(
      new URL(`../node_modules/maplibre-gl/dist/${file}`, import.meta.url)
    ),
    `${dest}${file}`
  )
}
