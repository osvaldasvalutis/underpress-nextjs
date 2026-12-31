import { sql } from "@payloadcms/db-postgres"

export async function up({ db, payload, req }) {
  await db.execute(sql`
   DROP TABLE "instagram_token" CASCADE;`)
}

export async function down({ db, payload, req }) {
  await db.execute(sql`
   CREATE TABLE "instagram_token" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"token" varchar,
  	"expires_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  `)
}
