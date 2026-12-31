import { sql } from "@payloadcms/db-postgres"

// the files themselves are copied to the new folder separately
export async function up({ db, payload, req }) {
  await db.execute(sql`
   ALTER TABLE "shop_images" ALTER COLUMN "prefix" SET DEFAULT 'shop';
  UPDATE "shop_images" SET "prefix" = 'shop', "url" = replace("url", '/shop-images/', '/shop/'), "sizes_w320_url" = replace("sizes_w320_url", '/shop-images/', '/shop/'), "sizes_w640_url" = replace("sizes_w640_url", '/shop-images/', '/shop/'), "sizes_w1080_url" = replace("sizes_w1080_url", '/shop-images/', '/shop/'), "sizes_w1600_url" = replace("sizes_w1600_url", '/shop-images/', '/shop/') WHERE "prefix" = 'shop-images';`)
}

export async function down({ db, payload, req }) {
  await db.execute(sql`
   ALTER TABLE "shop_images" ALTER COLUMN "prefix" SET DEFAULT 'shop-images';
  UPDATE "shop_images" SET "prefix" = 'shop-images', "url" = replace("url", '/shop/', '/shop-images/'), "sizes_w320_url" = replace("sizes_w320_url", '/shop/', '/shop-images/'), "sizes_w640_url" = replace("sizes_w640_url", '/shop/', '/shop-images/'), "sizes_w1080_url" = replace("sizes_w1080_url", '/shop/', '/shop-images/'), "sizes_w1600_url" = replace("sizes_w1600_url", '/shop/', '/shop-images/') WHERE "prefix" = 'shop';`)
}
