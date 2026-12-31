import { sql } from "@payloadcms/db-postgres"

export async function up({ db, payload, req }) {
  await db.execute(sql`
   DROP INDEX "categories_slug_idx";
  CREATE UNIQUE INDEX "parent_slug_idx" ON "categories" USING btree ("parent_id","slug");
  CREATE INDEX "categories_slug_idx" ON "categories" USING btree ("slug");`)
}

export async function down({ db, payload, req }) {
  await db.execute(sql`
   DROP INDEX "parent_slug_idx";
  DROP INDEX "categories_slug_idx";
  CREATE UNIQUE INDEX "categories_slug_idx" ON "categories" USING btree ("slug");`)
}
