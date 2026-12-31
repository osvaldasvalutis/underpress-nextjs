import { sql } from "@payloadcms/db-postgres"

export async function up({ db, payload, req }) {
  await db.execute(sql`
   ALTER TYPE "public"."enum_shop_orders_payment_method" ADD VALUE 'everypay' BEFORE 'opay';
  ALTER TABLE "shop_images" ALTER COLUMN "prefix" SET DEFAULT 'shop-images';`)
}

export async function down({ db, payload, req }) {
  await db.execute(sql`
   ALTER TABLE "shop_orders" ALTER COLUMN "payment_method" SET DATA TYPE text;
  DROP TYPE "public"."enum_shop_orders_payment_method";
  CREATE TYPE "public"."enum_shop_orders_payment_method" AS ENUM('opay', 'bank', 'montonio');
  ALTER TABLE "shop_orders" ALTER COLUMN "payment_method" SET DATA TYPE "public"."enum_shop_orders_payment_method" USING "payment_method"::"public"."enum_shop_orders_payment_method";
  ALTER TABLE "shop_images" ALTER COLUMN "prefix" SET DEFAULT 'images';`)
}
