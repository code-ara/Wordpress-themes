import { randomBytes } from "crypto";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { categories, coupons, orderItems, orders, posts, products, reviews } from "@/db/schema";
import { BOOTSTRAP_STATEMENTS } from "./bootstrap-sql";
import { calcShipping, PAID_STATUSES } from "./constants";
import { effectivePrice } from "./format";
import { reviewPool, seedCategories, seedCoupons, seedOrders, seedPosts, seedProducts } from "./seed-data";

const DAY = 86_400_000;
const HOUR = 3_600_000;
const SEED_MARKER = "arad:seeded";

const globalSeed = globalThis as typeof globalThis & { __aradSeedPromise?: Promise<void> };

/**
 * Makes sure the schema exists and the demo content is seeded exactly once.
 * Idempotent & concurrency-safe (advisory locks). A table comment is used as a "seeded" marker,
 * so content deleted later by the admin is never re-seeded.
 */
export function ensureSeeded(): Promise<void> {
  if (!globalSeed.__aradSeedPromise) {
    globalSeed.__aradSeedPromise = runSeed().catch((error) => {
      globalSeed.__aradSeedPromise = undefined;
      throw error;
    });
  }
  return globalSeed.__aradSeedPromise;
}

async function runSeed() {
  await ensureSchema();
  await seedCatalog();
  await seedBlog();
}

/** Creates missing tables (a fresh database gets the full DDL incl. foreign keys). */
async function ensureSchema() {
  const check = await db.execute<{ c: string | null; p: string | null }>(
    sql`select to_regclass('public.categories')::text as c, to_regclass('public.posts')::text as p`,
  );
  if (check.rows[0]?.c && check.rows[0]?.p) return;

  await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(742000)`);
    const r = await tx.execute<{ c: string | null }>(sql`select to_regclass('public.categories')::text as c`);
    const fresh = !r.rows[0]?.c;
    for (const statement of BOOTSTRAP_STATEMENTS) {
      const match = /^CREATE TABLE "([a-z_]+)"/.exec(statement);
      if (match) {
        const exists = await tx.execute<{ t: string | null }>(sql`select to_regclass(${`public.${match[1]}`})::text as t`);
        if (!exists.rows[0]?.t) await tx.execute(sql.raw(statement));
      } else if (fresh) {
        await tx.execute(sql.raw(statement));
      }
    }
  });
}

async function hasMarker(table: "categories" | "posts"): Promise<boolean> {
  const r = await db.execute<{ d: string | null }>(
    sql.raw(`select obj_description('public.${table}'::regclass, 'pg_class') as d`),
  );
  return r.rows[0]?.d === SEED_MARKER;
}

async function seedCatalog() {
  if (await hasMarker("categories")) return;

  await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(742001)`);
    const counts = await tx.execute<{ n: number }>(
      sql`select ((select count(*) from categories) + (select count(*) from products))::int as n`,
    );
    if (Number(counts.rows[0]?.n ?? 0) === 0) {
      const insertedCats = await tx
        .insert(categories)
        .values(seedCategories)
        .onConflictDoNothing()
        .returning({ id: categories.id, slug: categories.slug });
      const catId = new Map(insertedCats.map((c) => [c.slug, c.id]));
      const now = Date.now();

      const insertedProducts = await tx
        .insert(products)
        .values(
          seedProducts.map((p) => ({
            slug: p.slug,
            name: p.name,
            shortDescription: p.shortDescription,
            description: p.description,
            price: p.price,
            salePrice: p.salePrice ?? null,
            categoryId: catId.get(p.category) ?? null,
            images: p.images,
            sizes: p.sizes,
            colors: p.colors,
            stock: p.stock,
            sku: p.sku,
            material: p.material,
            brand: p.brand,
            featured: p.featured ?? false,
            status: "publish",
            salesCount: p.salesCount,
            createdAt: new Date(now - p.daysAgo * DAY - HOUR),
            updatedAt: new Date(now - p.daysAgo * DAY),
          })),
        )
        .onConflictDoNothing()
        .returning();

      const reviewRows: (typeof reviews.$inferInsert)[] = [];
      insertedProducts.forEach((p, i) => {
        const count = [3, 2, 0, 1][i % 4];
        for (let k = 0; k < count; k++) {
          const r = reviewPool[(i * 3 + k) % reviewPool.length];
          reviewRows.push({
            productId: p.id,
            name: r.name,
            rating: r.rating,
            comment: r.comment,
            approved: true,
            createdAt: new Date(now - (k + 1) * 2 * DAY - i * HOUR),
          });
        }
      });
      if (reviewRows.length) await tx.insert(reviews).values(reviewRows);

      await tx.execute(sql`
        update products p
        set rating_avg = r.avg, rating_count = r.cnt
        from (
          select product_id, avg(rating)::real as avg, count(*)::int as cnt
          from reviews where approved = true group by product_id
        ) r
        where r.product_id = p.id
      `);

      await tx.insert(coupons).values(seedCoupons).onConflictDoNothing();

      const bySlug = new Map(insertedProducts.map((p) => [p.slug, p]));
      for (const o of seedOrders) {
        const lines = o.items
          .map((it) => {
            const p = bySlug.get(it.slug);
            return p ? { p, ...it, price: effectivePrice(p) } : null;
          })
          .filter((l): l is NonNullable<typeof l> => l !== null);
        if (!lines.length) continue;
        const subtotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);
        const shippingCost = calcShipping(o.shippingMethod, subtotal) ?? 0;
        const created = new Date(now - o.daysAgo * DAY - 5 * HOUR);
        const [order] = await tx
          .insert(orders)
          .values({
            orderKey: `wc_order_${randomBytes(8).toString("hex")}`,
            status: o.status,
            customerName: o.customerName,
            phone: o.phone,
            email: o.email,
            province: o.province,
            city: o.city,
            address: o.address,
            postalCode: o.postalCode,
            paymentMethod: o.paymentMethod,
            shippingMethod: o.shippingMethod,
            subtotal,
            discount: 0,
            shippingCost,
            total: subtotal + shippingCost,
            paidAt: PAID_STATUSES.includes(o.status) && o.paymentMethod === "online" ? created : null,
            createdAt: created,
            updatedAt: created,
          })
          .returning({ id: orders.id });
        await tx.insert(orderItems).values(
          lines.map((l) => ({
            orderId: order.id,
            productId: l.p.id,
            productName: l.p.name,
            image: l.p.images[0] ?? "",
            price: l.price,
            quantity: l.quantity,
            size: l.size,
            color: l.color,
          })),
        );
      }
    }
    await tx.execute(sql.raw(`comment on table public.categories is '${SEED_MARKER}'`));
  });
}

async function seedBlog() {
  if (await hasMarker("posts")) return;

  await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(742002)`);
    const counts = await tx.execute<{ n: number }>(sql`select count(*)::int as n from posts`);
    if (Number(counts.rows[0]?.n ?? 0) === 0) {
      const now = Date.now();
      await tx
        .insert(posts)
        .values(
          seedPosts.map((p) => ({
            slug: p.slug,
            title: p.title,
            excerpt: p.excerpt,
            content: p.content,
            cover: p.cover,
            author: p.author,
            status: "publish",
            createdAt: new Date(now - p.daysAgo * DAY),
            updatedAt: new Date(now - p.daysAgo * DAY),
          })),
        )
        .onConflictDoNothing();
    }
    await tx.execute(sql.raw(`comment on table public.posts is '${SEED_MARKER}'`));
  });
}
