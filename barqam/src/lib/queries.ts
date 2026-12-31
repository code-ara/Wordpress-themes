import { and, asc, desc, eq, gte, ilike, inArray, lte, ne, or, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  categories,
  coupons,
  messages,
  orderItems,
  orders,
  posts,
  products,
  reviews,
} from "@/db/schema";
import type {
  CatalogItem,
  CategoryData,
  ProductCardData,
  ProductDetail,
  ProductQuery,
  ReviewData,
} from "@/lib/types";

/** Static export (GitHub Pages): make sure the temporary build database is seeded. */
async function ready() {
  if (process.env.STATIC_EXPORT !== "1") return;
  const { ensureSeeded } = await import("@/db/seed");
  await ensureSeeded();
}

function toCard(row: typeof products.$inferSelect & { categoryName?: string | null; categorySlug?: string | null }): ProductCardData {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    brand: row.brand,
    price: row.price,
    oldPrice: row.oldPrice,
    stock: row.stock,
    rating: row.rating,
    reviewCount: row.reviewCount,
    image: row.images[0] ?? null,
    images: row.images,
    badges: row.badges,
    isNew: row.isNew,
    bestSeller: row.bestSeller,
    energyLabel: row.energyLabel,
    warranty: row.warranty,
    colorName: row.colorName,
    shortDescription: row.shortDescription,
    categoryName: row.categoryName ?? null,
    categorySlug: row.categorySlug ?? null,
  };
}

function toDetail(
  row: typeof products.$inferSelect & { categoryName?: string | null; categorySlug?: string | null },
): ProductDetail {
  return {
    ...toCard(row),
    sku: row.sku,
    description: row.description,
    specs: row.specs,
    installmentEligible: row.installmentEligible,
    soldCount: row.soldCount,
    views: row.views,
    categoryId: row.categoryId,
    featured: row.featured,
    createdAt: row.createdAt,
  };
}

export async function listCategories(): Promise<CategoryData[]> {
  await ready();
  const rows = await db
    .select({
      id: categories.id,
      name: categories.name,
      slug: categories.slug,
      tagline: categories.tagline,
      icon: categories.icon,
      image: categories.image,
      count: sql<number>`count(${products.id})::int`,
    })
    .from(categories)
    .leftJoin(products, eq(products.categoryId, categories.id))
    .groupBy(categories.id)
    .orderBy(asc(categories.sortOrder));
  return rows.map((r) => ({ ...r, count: Number(r.count) }));
}

export async function queryProducts(query: ProductQuery) {
  await ready();
  const {
    q,
    category,
    brands,
    min,
    max,
    sort = "popular",
    inStock,
    isNew,
    page = 1,
    pageSize = 12,
  } = query;

  const conditions = [];
  if (q && q.trim().length > 0) {
    const term = `%${q.trim()}%`;
    conditions.push(
      or(
        ilike(products.name, term),
        ilike(products.brand, term),
        ilike(products.shortDescription, term),
        ilike(products.sku, term),
      ),
    );
  }
  if (category && category !== "all") {
    const cat = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.slug, category))
      .limit(1);
    if (cat[0]) conditions.push(eq(products.categoryId, cat[0].id));
    else conditions.push(sql`false`);
  }
  if (brands && brands.length > 0) conditions.push(inArray(products.brand, brands));
  if (typeof min === "number" && min > 0) conditions.push(gte(products.price, min));
  if (typeof max === "number" && max > 0) conditions.push(lte(products.price, max));
  if (inStock) conditions.push(gte(products.stock, 1));
  if (isNew) conditions.push(eq(products.isNew, true));

  const where = conditions.length ? and(...conditions) : undefined;

  const orderBy = {
    popular: desc(products.soldCount),
    newest: desc(products.createdAt),
    cheapest: asc(products.price),
    expensive: desc(products.price),
    rating: desc(products.rating),
    discount: desc(sql`coalesce(${products.oldPrice}, 0) - ${products.price}`),
  }[sort];

  const [items, totalRows, brandsRows] = await Promise.all([
    db
      .select({
        product: products,
        categoryName: categories.name,
        categorySlug: categories.slug,
      })
      .from(products)
      .leftJoin(categories, eq(categories.id, products.categoryId))
      .where(where)
      .orderBy(orderBy, desc(products.id))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db
      .select({ total: sql<number>`count(*)::int` })
      .from(products)
      .where(where),
    db.selectDistinct({ brand: products.brand }).from(products),
  ]);

  return {
    items: items.map((i) => toCard({ ...i.product, ...i })),
    total: Number(totalRows[0]?.total ?? 0),
    brands: brandsRows.map((b) => b.brand).sort((a, b) => a.localeCompare(b, "fa")),
    page,
    pageSize,
  };
}

export async function getProductBySlug(slug: string) {
  await ready();
  const rows = await db
    .select({
      product: products,
      categoryName: categories.name,
      categorySlug: categories.slug,
    })
    .from(products)
    .leftJoin(categories, eq(categories.id, products.categoryId))
    .where(eq(products.slug, slug))
    .limit(1);
  if (!rows[0]) return null;
  await db
    .update(products)
    .set({ views: sql`${products.views} + 1` })
    .where(eq(products.id, rows[0].product.id));
  return toDetail({ ...rows[0].product, ...rows[0] });
}

export async function getRelated(productId: number, categoryId: number, limit = 4) {
  await ready();
  const rows = await db
    .select({ product: products, categoryName: categories.name, categorySlug: categories.slug })
    .from(products)
    .leftJoin(categories, eq(categories.id, products.categoryId))
    .where(and(eq(products.categoryId, categoryId), ne(products.id, productId)))
    .orderBy(desc(products.soldCount))
    .limit(limit);
  return rows.map((r) => toCard({ ...r.product, ...r }));
}

export async function getFeatured(limit = 8) {
  await ready();
  const rows = await db
    .select({ product: products, categoryName: categories.name, categorySlug: categories.slug })
    .from(products)
    .leftJoin(categories, eq(categories.id, products.categoryId))
    .where(eq(products.featured, true))
    .orderBy(desc(products.soldCount))
    .limit(limit);
  return rows.map((r) => toCard({ ...r.product, ...r }));
}

export async function getBestSellers(limit = 8) {
  await ready();
  const rows = await db
    .select({ product: products, categoryName: categories.name, categorySlug: categories.slug })
    .from(products)
    .leftJoin(categories, eq(categories.id, products.categoryId))
    .orderBy(desc(products.soldCount))
    .limit(limit);
  return rows.map((r) => toCard({ ...r.product, ...r }));
}

export async function getNewArrivals(limit = 8) {
  await ready();
  const rows = await db
    .select({ product: products, categoryName: categories.name, categorySlug: categories.slug })
    .from(products)
    .leftJoin(categories, eq(categories.id, products.categoryId))
    .orderBy(desc(products.isNew), desc(products.createdAt))
    .limit(limit);
  return rows.map((r) => toCard({ ...r.product, ...r }));
}

export async function getDeals(limit = 6) {
  await ready();
  const rows = await db
    .select({ product: products, categoryName: categories.name, categorySlug: categories.slug })
    .from(products)
    .leftJoin(categories, eq(categories.id, products.categoryId))
    .where(sql`${products.oldPrice} is not null`)
    .orderBy(desc(sql`${products.oldPrice} - ${products.price}`))
    .limit(limit);
  return rows.map((r) => toCard({ ...r.product, ...r }));
}

export async function getReviewsForProduct(productId: number): Promise<ReviewData[]> {
  await ready();
  const rows = await db
    .select()
    .from(reviews)
    .where(eq(reviews.productId, productId))
    .orderBy(desc(reviews.createdAt));
  return rows.map((r) => ({ ...r, pros: r.pros ?? [], cons: r.cons ?? [] }));
}

export async function getProductsByIds(ids: number[]): Promise<ProductCardData[]> {
  await ready();
  if (!ids.length) return [];
  const rows = await db
    .select({ product: products, categoryName: categories.name, categorySlug: categories.slug })
    .from(products)
    .leftJoin(categories, eq(categories.id, products.categoryId))
    .where(inArray(products.id, ids));
  const map = new Map(rows.map((r) => [r.product.id, toCard({ ...r.product, ...r })]));
  return ids.map((id) => map.get(id)).filter(Boolean) as ProductCardData[];
}

export async function getProductsWithSpecs(ids: number[]): Promise<ProductDetail[]> {
  await ready();
  if (!ids.length) return [];
  const rows = await db
    .select({
      product: products,
      categoryName: categories.name,
      categorySlug: categories.slug,
    })
    .from(products)
    .leftJoin(categories, eq(categories.id, products.categoryId))
    .where(inArray(products.id, ids));
  const map = new Map(rows.map((r) => [r.product.id, toDetail({ ...r.product, ...r })]));
  return ids.map((id) => map.get(id)).filter(Boolean) as ProductDetail[];
}

export async function searchSuggestions(term: string, limit = 6): Promise<ProductCardData[]> {
  await ready();
  if (!term.trim()) return [];
  const like = `%${term.trim()}%`;
  const rows = await db
    .select({ product: products, categoryName: categories.name, categorySlug: categories.slug })
    .from(products)
    .leftJoin(categories, eq(categories.id, products.categoryId))
    .where(or(ilike(products.name, like), ilike(products.brand, like)))
    .orderBy(desc(products.soldCount))
    .limit(limit);
  return rows.map((r) => toCard({ ...r.product, ...r }));
}

export async function listCoupons() {
  await ready();
  return db.select().from(coupons).where(eq(coupons.active, true));
}

export async function getPriceBounds() {
  await ready();
  const rows = await db
    .select({
      min: sql<number>`coalesce(min(${products.price}), 0)::int`,
      max: sql<number>`coalesce(max(${products.price}), 0)::int`,
    })
    .from(products);
  return { min: Number(rows[0]?.min ?? 0), max: Number(rows[0]?.max ?? 0) };
}

export async function getStoreStats() {
  await ready();
  const [p, o, r, msgs] = await Promise.all([
    db.select({ total: sql<number>`count(*)::int`, low: sql<number>`count(*) filter (where stock < 8)::int` }).from(products),
    db
      .select({
        total: sql<number>`count(*)::int`,
        revenue: sql<number>`coalesce(sum(total), 0)::bigint`,
        pending: sql<number>`count(*) filter (where status = 'pending' or status = 'processing')::int`,
      })
      .from(orders),
    db.select({ total: sql<number>`count(*)::int` }).from(reviews),
    db
      .select({
        total: sql<number>`count(*)::int`,
        fresh: sql<number>`count(*) filter (where handled = false)::int`,
      })
      .from(messages),
  ]);
  return {
    products: Number(p[0]?.total ?? 0),
    lowStock: Number(p[0]?.low ?? 0),
    orders: Number(o[0]?.total ?? 0),
    revenue: Number(o[0]?.revenue ?? 0),
    pendingOrders: Number(o[0]?.pending ?? 0),
    reviews: Number(r[0]?.total ?? 0),
    messages: Number(msgs[0]?.total ?? 0),
    freshMessages: Number(msgs[0]?.fresh ?? 0),
  };
}

export async function listOrdersWithItems(limit?: number) {
  await ready();
  const rows = await db
    .select()
    .from(orders)
    .orderBy(desc(orders.createdAt))
    .limit(limit ?? 200);
  const items = rows.length
    ? await db
        .select()
        .from(orderItems)
        .where(inArray(orderItems.orderId, rows.map((r) => r.id)))
    : [];
  return rows.map((o) => ({
    ...o,
    items: items.filter((i) => i.orderId === o.id),
  }));
}

export async function listPosts() {
  await ready();
  return db.select().from(posts).orderBy(desc(posts.publishedAt));
}

export async function getPost(slug: string) {
  await ready();
  const rows = await db.select().from(posts).where(eq(posts.slug, slug)).limit(1);
  return rows[0] ?? null;
}

/** تمام محصولات به‌صورت سبک (برای صفحه فروشگاه در خروجی استاتیک) */
export async function listAllCatalogItems(): Promise<CatalogItem[]> {
  await ready();
  const rows = await db
    .select({ product: products, categoryName: categories.name, categorySlug: categories.slug })
    .from(products)
    .leftJoin(categories, eq(categories.id, products.categoryId))
    .orderBy(desc(products.soldCount));
  return rows.map((r) => ({
    ...toCard({ ...r.product, ...r }),
    sku: r.product.sku,
    soldCount: r.product.soldCount,
    createdAt: r.product.createdAt.toISOString(),
  }));
}

/** تمام محصولات همراه مشخصات کامل (برای catalog.json در خروجی استاتیک) */
export async function listAllProductDetails(): Promise<ProductDetail[]> {
  await ready();
  const rows = await db
    .select({ product: products, categoryName: categories.name, categorySlug: categories.slug })
    .from(products)
    .leftJoin(categories, eq(categories.id, products.categoryId))
    .orderBy(desc(products.soldCount));
  return rows.map((r) => toDetail({ ...r.product, ...r }));
}
