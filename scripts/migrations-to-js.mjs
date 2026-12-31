// `payload migrate:create` writes TypeScript, which Payload's CLI can't load
// here (it runs with `--disable-transpile`): turns the new files into JS

import fs from "node:fs"
import { fileURLToPath } from "node:url"

const DIR = fileURLToPath(new URL("../migrations/", import.meta.url))

fs.rmSync(`${DIR}index.ts`, { force: true })

for (const file of fs.readdirSync(DIR).filter((f) => f.endsWith(".ts"))) {
  const source = fs
    .readFileSync(DIR + file, "utf8")
    .replace(
      /import \{[^}]*\} from (['"])@payloadcms\/db-postgres\1/,
      () => 'import { sql } from "@payloadcms/db-postgres"'
    )
    .replace(/: Migrate(Up|Down)Args\): Promise<void>/g, ")")

  fs.writeFileSync(DIR + file.replace(/\.ts$/, ".js"), source)
  fs.rmSync(DIR + file)
}
