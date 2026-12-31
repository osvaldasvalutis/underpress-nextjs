import { sql } from "@payloadcms/db-postgres"

export async function up({ db, payload, req }) {
  await db.execute(sql`
   ALTER TABLE "instagram_posts" ADD COLUMN "pinned" boolean DEFAULT false;`)
}

export async function down({ db, payload, req }) {
  await db.execute(sql`
   ALTER TABLE "instagram_posts" DROP COLUMN "pinned";`)
}
