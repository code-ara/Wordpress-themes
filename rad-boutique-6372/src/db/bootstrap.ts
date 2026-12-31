import { sql } from "drizzle-orm";
import { db } from "@/db";

/**
 * Creates the tables when the database is empty, so the shop boots on a fresh
 * database without a manual migration step. The statements mirror
 * `drizzle-kit export` for src/db/schema.ts (same constraint and index names),
 * so a later `drizzle-kit push` sees no difference.
 */
const TABLES = ["categories", "coupons", "order_items", "orders", "products", "reviews", "subscribers"];

const fk = (name: string, statement: string) =>
  `DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = '${name}') THEN ${statement}; END IF; END $$`;

const STATEMENTS: string[] = [
  `CREATE TABLE IF NOT EXISTS "categories" (
    "id" serial PRIMARY KEY NOT NULL,
    "slug" text NOT NULL,
    "name" text NOT NULL,
    "blurb" text DEFAULT '' NOT NULL,
    "image" text DEFAULT '' NOT NULL,
    "sort_order" integer DEFAULT 0 NOT NULL,
    CONSTRAINT "categories_slug_unique" UNIQUE("slug")
  )`,
  `CREATE TABLE IF NOT EXISTS "coupons" (
    "id" serial PRIMARY KEY NOT NULL,
    "code" text NOT NULL,
    "percent" integer NOT NULL,
    "min_subtotal" integer DEFAULT 0 NOT NULL,
    "active" boolean DEFAULT true NOT NULL,
    CONSTRAINT "coupons_code_unique" UNIQUE("code")
  )`,
  `CREATE TABLE IF NOT EXISTS "orders" (
    "id" serial PRIMARY KEY NOT NULL,
    "code" text NOT NULL,
    "access_token" text NOT NULL,
    "customer_name" text NOT NULL,
    "phone" text NOT NULL,
    "email" text,
    "province" text NOT NULL,
    "city" text NOT NULL,
    "address" text NOT NULL,
    "postal_code" text NOT NULL,
    "note" text,
    "shipping_method" text NOT NULL,
    "shipping_cost" integer DEFAULT 0 NOT NULL,
    "payment_method" text NOT NULL,
    "subtotal" integer NOT NULL,
    "discount" integer DEFAULT 0 NOT NULL,
    "coupon_code" text,
    "total" integer NOT NULL,
    "status" text DEFAULT 'pending' NOT NULL,
    "created_at" timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT "orders_code_unique" UNIQUE("code")
  )`,
  `CREATE TABLE IF NOT EXISTS "products" (
    "id" serial PRIMARY KEY NOT NULL,
    "slug" text NOT NULL,
    "name" text NOT NULL,
    "category_id" integer NOT NULL,
    "description" text DEFAULT '' NOT NULL,
    "price" integer NOT NULL,
    "sale_price" integer,
    "stock" integer DEFAULT 0 NOT NULL,
    "sizes" text[] DEFAULT '{}'::text[] NOT NULL,
    "colors" jsonb DEFAULT '[]'::jsonb NOT NULL,
    "images" text[] DEFAULT '{}'::text[] NOT NULL,
    "specs" jsonb DEFAULT '[]'::jsonb NOT NULL,
    "featured" boolean DEFAULT false NOT NULL,
    "is_active" boolean DEFAULT true NOT NULL,
    "sold_count" integer DEFAULT 0 NOT NULL,
    "created_at" timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT "products_slug_unique" UNIQUE("slug")
  )`,
  `CREATE TABLE IF NOT EXISTS "order_items" (
    "id" serial PRIMARY KEY NOT NULL,
    "order_id" integer NOT NULL,
    "product_id" integer,
    "name" text NOT NULL,
    "image" text DEFAULT '' NOT NULL,
    "size" text DEFAULT '' NOT NULL,
    "color" text DEFAULT '' NOT NULL,
    "unit_price" integer NOT NULL,
    "qty" integer NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "reviews" (
    "id" serial PRIMARY KEY NOT NULL,
    "product_id" integer NOT NULL,
    "author" text NOT NULL,
    "rating" integer NOT NULL,
    "body" text NOT NULL,
    "approved" boolean DEFAULT false NOT NULL,
    "created_at" timestamp with time zone DEFAULT now() NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS "subscribers" (
    "id" serial PRIMARY KEY NOT NULL,
    "email" text NOT NULL,
    "created_at" timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT "subscribers_email_unique" UNIQUE("email")
  )`,
  fk(
    "order_items_order_id_orders_id_fk",
    `ALTER TABLE "order_items" ADD CONSTRAINT "order_items_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action`,
  ),
  fk(
    "order_items_product_id_products_id_fk",
    `ALTER TABLE "order_items" ADD CONSTRAINT "order_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action`,
  ),
  fk(
    "products_category_id_categories_id_fk",
    `ALTER TABLE "products" ADD CONSTRAINT "products_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE no action ON UPDATE no action`,
  ),
  fk(
    "reviews_product_id_products_id_fk",
    `ALTER TABLE "reviews" ADD CONSTRAINT "reviews_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action`,
  ),
  `CREATE INDEX IF NOT EXISTS "order_items_order_idx" ON "order_items" USING btree ("order_id")`,
  `CREATE INDEX IF NOT EXISTS "orders_created_idx" ON "orders" USING btree ("created_at")`,
  `CREATE INDEX IF NOT EXISTS "products_category_idx" ON "products" USING btree ("category_id")`,
  `CREATE INDEX IF NOT EXISTS "reviews_product_idx" ON "reviews" USING btree ("product_id")`,
];

export async function ensureSchema(): Promise<void> {
  const existing = await db.execute<{ n: number }>(sql`
    select count(*)::int as n
    from information_schema.tables
    where table_schema = 'public'
      and table_name in ('categories', 'coupons', 'order_items', 'orders', 'products', 'reviews', 'subscribers')
  `);
  if (Number(existing.rows[0]?.n ?? 0) === TABLES.length) return;

  await db.transaction(async (tx) => {
    // Serialise concurrent cold starts.
    await tx.execute(sql`select pg_advisory_xact_lock(7482113)`);
    for (const statement of STATEMENTS) {
      await tx.execute(sql.raw(statement));
    }
  });
}
