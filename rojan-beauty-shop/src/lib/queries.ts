import { and, asc, desc, eq, gte, ilike, inArray, lte, ne, or, sql } from "drizzle-orm";

import { db } from "@/db";
import { categories, coupons, messages, newsletterSubscribers, orders, posts, products, reviews } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";

export type ProductRow = typeof products.$inferSelect;

async function ready() {
  await ensureSeeded();
}

export type ProductFilters = {
  q?: string;
  category?: string;
  brands?: string[];
  tags?: string[];
  min?: number;
  max?: number;
  sort?: "newest" | "bestselling" | "cheapest" | "expensive" | "popular" | "discount";
  inStock?: boolean;
  page?: number;
  perPage?: number;
};

export async function searchProducts(filters: ProductFilters = {}) {
  await ready();

  const conditions = [];
  if (filters.category && filters.category !== "all") {
    conditions.push(eq(products.categorySlug, filters.category));
  }
  if (filters.q && filters.q.trim()) {
    const term = `%${filters.q.trim()}%`;
    conditions.push(
      or(
        ilike(products.name, term),
        ilike(products.brand, term),
        ilike(products.shortDescription, term),
        sql`${products.tags}::text ILIKE ${term}`,
      ),
    );
  }
  if (filters.brands?.length) {
    conditions.push(inArray(products.brand, filters.brands));
  }
  if (filters.tags?.length) {
    conditions.push(
      or(
        ...filters.tags.map((tag) =>
          sql`EXISTS (SELECT 1 FROM unnest(${products.tags}) AS t WHERE t = ${tag})`,
        ),
      ),
    );
  }
  if (typeof filters.min === "number" && filters.min > 0) {
    conditions.push(gte(products.price, filters.min));
  }
  if (typeof filters.max === "number" && filters.max > 0) {
    conditions.push(lte(products.price, filters.max));
  }
  if (filters.inStock) {
    conditions.push(gte(products.stock, 1));
  }

  const where = conditions.length ? and(...conditions) : undefined;

  const orderMap = {
    newest: desc(products.isNew),
    bestselling: desc(products.sold),
    cheapest: asc(products.price),
    expensive: desc(products.price),
    popular: desc(products.reviewCount),
    discount: sql`((${products.oldPrice} - ${products.price})::float / NULLIF(${products.oldPrice},0)) DESC NULLS LAST`,
  } as const;

  const orderBy = [
    orderMap[filters.sort ?? "bestselling"] ?? desc(products.sold),
    desc(products.id),
  ];

  const perPage = filters.perPage ?? 12;
  const page = Math.max(1, filters.page ?? 1);

  const [{ total }] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(products)
    .where(where);

  const items = await db
    .select()
    .from(products)
    .where(where)
    .orderBy(...orderBy)
    .limit(perPage)
    .offset((page - 1) * perPage);

  return { items, total, page, perPage, pages: Math.max(1, Math.ceil(total / perPage)) };
}

export async function getCategories() {
  await ready();
  return db.select().from(categories).orderBy(asc(categories.sortOrder));
}

export async function getBrands(): Promise<string[]> {
  await ready();
  const rows = await db.selectDistinct({ brand: products.brand }).from(products);
  return rows.map((row) => row.brand).sort((a, b) => a.localeCompare(b, "fa"));
}

export async function getTagOptions(): Promise<string[]> {
  await ready();
  const rows = await db.select({ tags: products.tags }).from(products);
  const set = new Set<string>();
  rows.forEach((row) => row.tags.forEach((tag) => set.add(tag)));
  return Array.from(set).sort((a, b) => a.localeCompare(b, "fa"));
}

export async function getPriceBounds() {
  await ready();
  const [row] = await db
    .select({
      min: sql<number>`coalesce(min(${products.price}),0)::int`,
      max: sql<number>`coalesce(max(${products.price}),0)::int`,
    })
    .from(products);
  return { min: row?.min ?? 0, max: row?.max ?? 0 };
}

export async function getProductBySlug(slug: string) {
  await ready();
  const [row] = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
  if (!row) return null;
  await db
    .update(products)
    .set({ views: row.views + 1 })
    .where(eq(products.id, row.id));
  return row;
}

export async function getProductsBySlugs(slugs: string[]) {
  await ready();
  if (!slugs.length) return [];
  return db.select().from(products).where(inArray(products.slug, slugs));
}

export async function getFlagged(flag: "isFeatured" | "isNew" | "isBestseller", limit = 8) {
  await ready();
  return db
    .select()
    .from(products)
    .where(eq(products[flag], true))
    .orderBy(desc(products.sold), desc(products.id))
    .limit(limit);
}

export async function getRelated(product: ProductRow, limit = 4) {
  await ready();
  const sameCategory = await db
    .select()
    .from(products)
    .where(and(eq(products.categorySlug, product.categorySlug), ne(products.id, product.id)))
    .orderBy(desc(products.sold))
    .limit(limit);

  if (sameCategory.length >= limit) return sameCategory.slice(0, limit);

  const ids = new Set(sameCategory.map((row) => row.id));
  const more = await db
    .select()
    .from(products)
    .where(and(eq(products.isFeatured, true), ne(products.id, product.id)))
    .orderBy(desc(products.sold))
    .limit(limit);

  const merged = [...sameCategory];
  for (const row of more) {
    if (merged.length >= limit) break;
    if (!ids.has(row.id)) {
      merged.push(row);
      ids.add(row.id);
    }
  }
  return merged;
}

export async function getProductReviews(slug: string) {
  await ready();
  return db
    .select()
    .from(reviews)
    .where(eq(reviews.productSlug, slug))
    .orderBy(desc(reviews.createdAt))
    .limit(30);
}

export async function addReview(input: {
  productSlug: string;
  author: string;
  rating: number;
  title?: string;
  body: string;
}) {
  await ready();
  const [created] = await db.insert(reviews).values(input).returning();

  const [agg] = await db
    .select({
      sum: sql<number>`coalesce(sum(${reviews.rating}),0)::int`,
      count: sql<number>`count(*)::int`,
    })
    .from(reviews)
    .where(eq(reviews.productSlug, input.productSlug));

  const count = agg?.count ?? 0;
  const sum = agg?.sum ?? 0;

  const [product] = await db
    .update(products)
    .set({
      reviewCount: count,
      ratingSum: sum,
      rating: count ? Math.round((sum / count) * 10) : 0,
    })
    .where(eq(products.slug, input.productSlug))
    .returning();

  return { review: created, product };
}

export async function getPosts() {
  await ready();
  return db.select().from(posts).orderBy(desc(posts.createdAt));
}

export async function getPost(slug: string) {
  await ready();
  const [row] = await db.select().from(posts).where(eq(posts.slug, slug)).limit(1);
  return row ?? null;
}

export async function findCoupon(code: string) {
  await ready();
  const normalized = code.trim().toUpperCase();
  const [row] = await db
    .select()
    .from(coupons)
    .where(and(eq(coupons.code, normalized), eq(coupons.active, true)))
    .limit(1);
  return row ?? null;
}

export async function createOrder(input: {
  customerName: string;
  phone: string;
  email?: string | null;
  province: string;
  city: string;
  address: string;
  postalCode?: string | null;
  note?: string | null;
  paymentMethod: string;
  items: {
    productId: number;
    slug: string;
    name: string;
    brand: string;
    price: number;
    qty: number;
    image: string;
    shade?: string;
  }[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  couponCode?: string | null;
}) {
  await ready();

  const code = `RJN-${Math.floor(10000 + Math.random() * 89999)}`;

  const [order] = await db
    .insert(orders)
    .values({
      code,
      customerName: input.customerName,
      phone: input.phone,
      email: input.email ?? null,
      province: input.province,
      city: input.city,
      address: input.address,
      postalCode: input.postalCode ?? null,
      note: input.note ?? null,
      paymentMethod: input.paymentMethod,
      items: input.items,
      subtotal: input.subtotal,
      discount: input.discount,
      shipping: input.shipping,
      total: input.total,
      couponCode: input.couponCode ?? null,
      status: "pending",
    })
    .returning();

  for (const item of input.items) {
    await db.execute(
      sql`update ${products} set stock = greatest(stock - ${item.qty}, 0), sold = sold + ${item.qty} where slug = ${item.slug}`,
    );
  }

  return order;
}

export async function getOrderByCode(code: string) {
  await ready();
  const [row] = await db.select().from(orders).where(eq(orders.code, code)).limit(1);
  return row ?? null;
}

export async function getAdminData() {
  await ready();

  const [stats] = await db
    .select({
      revenue: sql<number>`coalesce(sum(${orders.total}) FILTER (WHERE ${orders.status} <> 'cancelled'),0)::int`,
      orderCount: sql<number>`count(${orders.id})::int`,
      productCount: sql<number>`(select count(*) from ${products})::int`,
      lowStock: sql<number>`(select count(*) from ${products} where ${products.stock} < 15)::int`,
      customerCount: sql<number>`(select count(distinct ${orders.phone}) from ${orders})::int`,
      reviewCount: sql<number>`(select count(*) from ${reviews})::int`,
    })
    .from(orders);

  const recentOrders = await db.select().from(orders).orderBy(desc(orders.createdAt)).limit(12);
  const allProducts = await db.select().from(products).orderBy(desc(products.sold));
  const subscriberCount = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(newsletterSubscribers);
  const messageRows = await db.select().from(messages).orderBy(desc(messages.createdAt)).limit(10);
  const bestsellers = allProducts.slice(0, 5);

  return {
    stats: {
      revenue: stats?.revenue ?? 0,
      orderCount: stats?.orderCount ?? 0,
      productCount: stats?.productCount ?? 0,
      lowStock: stats?.lowStock ?? 0,
      customerCount: stats?.customerCount ?? 0,
      reviewCount: stats?.reviewCount ?? 0,
      subscribers: subscriberCount[0]?.count ?? 0,
    },
    recentOrders,
    products: allProducts,
    bestsellers,
    messages: messageRows,
  };
}

export type OrderStatus = typeof orders.$inferSelect["status"];

export async function updateOrderStatus(id: number, status: OrderStatus) {
  await ready();
  const [row] = await db.update(orders).set({ status }).where(eq(orders.id, id)).returning();
  return row ?? null;
}

export async function updateProductStock(id: number, stock: number) {
  await ready();
  const [row] = await db
    .update(products)
    .set({ stock: Math.max(0, Math.round(stock)) })
    .where(eq(products.id, id))
    .returning();
  return row ?? null;
}

export async function subscribe(email: string) {
  await ready();
  const existing = await db
    .select()
    .from(newsletterSubscribers)
    .where(eq(newsletterSubscribers.email, email))
    .limit(1);
  if (existing.length) return { ok: true, duplicate: true };
  await db.insert(newsletterSubscribers).values({ email });
  return { ok: true, duplicate: false };
}

export async function saveMessage(input: {
  name: string;
  email?: string | null;
  phone?: string | null;
  subject?: string | null;
  body: string;
}) {
  await ready();
  const [row] = await db.insert(messages).values(input).returning();
  return row;
}
