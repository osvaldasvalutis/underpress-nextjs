import { sql } from "@payloadcms/db-postgres"

export async function up({ db, payload, req }) {
  await db.execute(sql`
   CREATE TABLE "instagram_videos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"instagram_id" varchar NOT NULL,
  	"shortcode" varchar NOT NULL,
  	"date" timestamp(3) with time zone NOT NULL,
  	"image_id" integer,
  	"video_id" integer NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "instagram_videos_id" integer;
  ALTER TABLE "instagram_videos" ADD CONSTRAINT "instagram_videos_image_id_instagram_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."instagram_media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "instagram_videos" ADD CONSTRAINT "instagram_videos_video_id_instagram_media_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."instagram_media"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "instagram_videos_instagram_id_idx" ON "instagram_videos" USING btree ("instagram_id");
  CREATE INDEX "instagram_videos_date_idx" ON "instagram_videos" USING btree ("date");
  CREATE INDEX "instagram_videos_image_idx" ON "instagram_videos" USING btree ("image_id");
  CREATE INDEX "instagram_videos_video_idx" ON "instagram_videos" USING btree ("video_id");
  CREATE INDEX "instagram_videos_updated_at_idx" ON "instagram_videos" USING btree ("updated_at");
  CREATE INDEX "instagram_videos_created_at_idx" ON "instagram_videos" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_instagram_videos_fk" FOREIGN KEY ("instagram_videos_id") REFERENCES "public"."instagram_videos"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_instagram_videos_id_idx" ON "payload_locked_documents_rels" USING btree ("instagram_videos_id");`)
}

export async function down({ db, payload, req }) {
  await db.execute(sql`
   ALTER TABLE "instagram_videos" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "instagram_videos" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_instagram_videos_fk";
  
  DROP INDEX "payload_locked_documents_rels_instagram_videos_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "instagram_videos_id";`)
}
