import { sql } from "drizzle-orm";
import { db } from "@/db";
import { categories, products } from "@/db/schema";
import { seedCategories, seedProducts } from "@/lib/catalog";

let seedPromise: Promise<void> | null = null;

/** Idempotent bootstrap: create tables if missing, seed catalog once. */
export function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = doSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}

async function doSeed(): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS categories (
      id serial PRIMARY KEY,
      slug text NOT NULL UNIQUE,
      name text NOT NULL,
      tagline text,
      image text,
      sort integer NOT NULL DEFAULT 0
    )
  `);
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS products (
      id serial PRIMARY KEY,
      slug text NOT NULL UNIQUE,
      name text NOT NULL,
      category_id integer NOT NULL REFERENCES categories(id),
      price integer NOT NULL,
      sale_price integer,
      description text NOT NULL,
      details text NOT NULL DEFAULT '',
      features jsonb NOT NULL DEFAULT '[]'::jsonb,
      image text NOT NULL,
      stock integer NOT NULL DEFAULT 10,
      rating real NOT NULL DEFAULT 4.5,
      reviews integer NOT NULL DEFAULT 0,
      featured boolean NOT NULL DEFAULT false,
      is_new boolean NOT NULL DEFAULT true,
      created_at timestamp NOT NULL DEFAULT now()
    )
  `);
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS orders (
      id serial PRIMARY KEY,
      code text NOT NULL UNIQUE,
      customer_name text NOT NULL,
      phone text NOT NULL,
      city text NOT NULL,
      address text NOT NULL,
      postal_code text,
      note text,
      payment_method text NOT NULL DEFAULT 'online',
      status text NOT NULL DEFAULT 'pending',
      subtotal integer NOT NULL,
      shipping integer NOT NULL DEFAULT 0,
      total integer NOT NULL,
      created_at timestamp NOT NULL DEFAULT now()
    )
  `);
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS order_items (
      id serial PRIMARY KEY,
      order_id integer NOT NULL REFERENCES orders(id),
      product_id integer NOT NULL REFERENCES products(id),
      name text NOT NULL,
      image text NOT NULL,
      price integer NOT NULL,
      qty integer NOT NULL
    )
  `);
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS subscribers (
      id serial PRIMARY KEY,
      email text NOT NULL UNIQUE,
      created_at timestamp NOT NULL DEFAULT now()
    )
  `);

  const rows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(products);
  if ((rows[0]?.count ?? 0) > 0) return;

  const insertedCats = await db
    .insert(categories)
    .values(seedCategories)
    .onConflictDoNothing()
    .returning({ id: categories.id, slug: categories.slug });

  const catIdBySlug = new Map(insertedCats.map((c) => [c.slug, c.id]));
  if (catIdBySlug.size === 0) {
    const existing = await db
      .select({ id: categories.id, slug: categories.slug })
      .from(categories);
    for (const c of existing) catIdBySlug.set(c.slug, c.id);
  }

  await db
    .insert(products)
    .values(
      seedProducts.map((p) => ({
        slug: p.slug,
        name: p.name,
        categoryId: catIdBySlug.get(p.categorySlug)!,
        price: p.price,
        salePrice: p.salePrice,
        description: p.description,
        details: p.details,
        features: p.features,
        image: p.image,
        stock: p.stock,
        rating: p.rating,
        reviews: p.reviews,
        featured: p.featured,
        isNew: p.isNew,
      }))
    )
    .onConflictDoNothing();
}