import { count } from "drizzle-orm";
import { db } from "@/db";
import { ensureSchema } from "@/db/bootstrap";
import { categories, coupons, products, reviews } from "@/db/schema";
import { SEED_CATEGORIES, SEED_COUPONS, SEED_PRODUCTS, SEED_REVIEWS } from "@/lib/seed-data";

const DAY = 24 * 60 * 60 * 1000;

const globalForSeed = globalThis as typeof globalThis & { __radSeedPromise?: Promise<void> };

async function seed(): Promise<void> {
  await ensureSchema();
  const [{ value }] = await db.select({ value: count() }).from(categories);
  if (value > 0) return;

  await db.transaction(async (tx) => {
    await tx.insert(categories).values(SEED_CATEGORIES).onConflictDoNothing();
    const cats = await tx.select({ id: categories.id, slug: categories.slug }).from(categories);
    const catId = new Map(cats.map((c) => [c.slug, c.id]));

    const now = Date.now();
    await tx
      .insert(products)
      .values(
        SEED_PRODUCTS.map((p) => ({
          slug: p.slug,
          name: p.name,
          categoryId: catId.get(p.category)!,
          description: p.description,
          price: p.price,
          salePrice: p.salePrice ?? null,
          stock: p.stock,
          sizes: p.sizes,
          colors: p.colors,
          images: p.images,
          specs: p.specs,
          featured: p.featured ?? false,
          soldCount: p.soldCount,
          createdAt: new Date(now - p.daysAgo * DAY),
        })),
      )
      .onConflictDoNothing();

    const prods = await tx.select({ id: products.id, slug: products.slug }).from(products);
    const prodId = new Map(prods.map((p) => [p.slug, p.id]));

    const [{ value: reviewCount }] = await tx.select({ value: count() }).from(reviews);
    if (reviewCount === 0) {
      await tx.insert(reviews).values(
        SEED_REVIEWS.filter((r) => prodId.has(r.product)).map((r) => ({
          productId: prodId.get(r.product)!,
          author: r.author,
          rating: r.rating,
          body: r.body,
          approved: true,
          createdAt: new Date(now - r.daysAgo * DAY),
        })),
      );
    }

    await tx.insert(coupons).values(SEED_COUPONS).onConflictDoNothing();
  });
}

/** Fills an empty database with the starter catalogue. Safe to call on every request. */
export function ensureSeeded(): Promise<void> {
  if (!globalForSeed.__radSeedPromise) {
    globalForSeed.__radSeedPromise = seed().catch((error) => {
      globalForSeed.__radSeedPromise = undefined;
      throw error;
    });
  }
  return globalForSeed.__radSeedPromise;
}
