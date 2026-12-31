import { and, asc, desc, eq, ilike, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { ensureSeeded } from "@/db/seed";
import {
  categories,
  goldRates,
  messages,
  orderItems,
  orders,
  posts,
  products,
  reviews,
  subscribers,
  type Category,
  type GoldRate,
  type Order,
  type OrderItem,
  type Post,
  type Product,
  type Review,
} from "@/db/schema";
import { FALLBACK_RATE, productPrice, type RateLike } from "@/lib/pricing";

export type Rate = GoldRate;

export async function getRate(): Promise<Rate> {
  await ensureSeeded();
  try {
    const rows = await db.select().from(goldRates).orderBy(desc(goldRates.id)).limit(1);
    if (rows[0]) return rows[0];
  } catch (error) {
    console.error("getRate failed", error);
  }
  return {
    id: 0,
    gram18: FALLBACK_RATE.gram18,
    gram21: FALLBACK_RATE.gram21,
    gram24: FALLBACK_RATE.gram24,
    mesghal: 31_680_000,
    coin: 78_500_000,
    source: "بازار داخلی تهران",
    changePercent: "0",
    updatedAt: new Date(),
  };
}

export function rateLike(rate: Rate): RateLike {
  return { gram18: rate.gram18, gram21: rate.gram21, gram24: rate.gram24 };
}

export async function getCategories(): Promise<Category[]> {
  await ensureSeeded();
  try {
    return await db.select().from(categories).orderBy(asc(categories.sortOrder));
  } catch (error) {
    console.error("getCategories failed", error);
    return [];
  }
}

export type ProductFilter = {
  category?: string;
  karat?: number;
  search?: string;
  tag?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  page?: number;
  perPage?: number;
  onlyAvailable?: boolean;
};

export type ProductWithPrice = Product & { price: number };

export async function getProducts(filter: ProductFilter = {}) {
  await ensureSeeded();
  const rate = rateLike(await getRate());
  const perPage = filter.perPage ?? 12;
  const page = Math.max(1, filter.page ?? 1);

  try {
    const conditions = [];
    if (filter.category) conditions.push(eq(products.categorySlug, filter.category));
    if (filter.karat) conditions.push(eq(products.karat, filter.karat));
    if (filter.search) {
      const needle = `%${filter.search}%`;
      conditions.push(
        or(
          ilike(products.title, needle),
          ilike(products.shortDesc, needle),
          ilike(products.categorySlug, needle),
        ),
      );
    }
    if (filter.onlyAvailable) conditions.push(sql`${products.stock} > 0`);

    const rows = await db
      .select()
      .from(products)
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(desc(products.isFeatured), desc(products.id));

    let list: ProductWithPrice[] = rows.map((row) => ({
      ...row,
      price: productPrice(row, rate),
    }));

    if (filter.tag) {
      const tag = filter.tag;
      list = list.filter((item) => item.tags.some((t) => t.includes(tag)));
    }
    if (typeof filter.minPrice === "number" && filter.minPrice > 0) {
      list = list.filter((item) => item.price >= filter.minPrice!);
    }
    if (typeof filter.maxPrice === "number" && filter.maxPrice > 0) {
      list = list.filter((item) => item.price <= filter.maxPrice!);
    }

    switch (filter.sort) {
      case "cheap":
        list.sort((a, b) => a.price - b.price);
        break;
      case "expensive":
        list.sort((a, b) => b.price - a.price);
        break;
      case "popular":
        list.sort((a, b) => b.sales - a.sales);
        break;
      case "rating":
        list.sort((a, b) => Number(b.rating) - Number(a.rating));
        break;
      case "weight":
        list.sort((a, b) => Number(b.weight) - Number(a.weight));
        break;
      default:
        break;
    }

    const total = list.length;
    const start = (page - 1) * perPage;
    return {
      items: list.slice(start, start + perPage),
      total,
      page,
      perPage,
      pages: Math.max(1, Math.ceil(total / perPage)),
    };
  } catch (error) {
    console.error("getProducts failed", error);
    return { items: [], total: 0, page: 1, perPage, pages: 1 };
  }
}

export async function getProductBySlug(slug: string) {
  await ensureSeeded();
  const rate = rateLike(await getRate());
  try {
    const rows = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
    if (!rows[0]) return null;
    return { ...rows[0], price: productPrice(rows[0], rate) } satisfies ProductWithPrice;
  } catch (error) {
    console.error("getProductBySlug failed", error);
    return null;
  }
}

export async function getFeatured(limit = 8) {
  const { items } = await getProducts({ perPage: 200 });
  return items.filter((item) => item.isFeatured).slice(0, limit);
}

export async function getBestSellers(limit = 5) {
  const { items } = await getProducts({ perPage: 100 });
  return [...items].sort((a, b) => b.sales - a.sales).slice(0, limit);
}

export async function getNewest(limit = 8) {
  const { items } = await getProducts({ perPage: 100 });
  return items.filter((item) => item.isNew).slice(0, limit);
}

export async function getRelated(categorySlug: string, excludeId: number, limit = 4) {
  const { items } = await getProducts({ category: categorySlug, perPage: 100 });
  return items.filter((item) => item.id !== excludeId).slice(0, limit);
}

export async function getPosts(limit?: number): Promise<Post[]> {
  await ensureSeeded();
  try {
    const query = db.select().from(posts).orderBy(desc(posts.views));
    const rows = limit ? await query.limit(limit) : await query;
    return rows;
  } catch (error) {
    console.error("getPosts failed", error);
    return [];
  }
}

export async function getPostBySlug(slug: string) {
  await ensureSeeded();
  try {
    const rows = await db.select().from(posts).where(eq(posts.slug, slug)).limit(1);
    return rows[0] ?? null;
  } catch (error) {
    console.error("getPostBySlug failed", error);
    return null;
  }
}

export async function getReviews(productId: number): Promise<Review[]> {
  try {
    return await db
      .select()
      .from(reviews)
      .where(eq(reviews.productId, productId))
      .orderBy(desc(reviews.id));
  } catch (error) {
    console.error("getReviews failed", error);
    return [];
  }
}

export async function getOrderByCode(code: string): Promise<{ order: Order; items: OrderItem[] } | null> {
  try {
    const rows = await db.select().from(orders).where(eq(orders.code, code)).limit(1);
    const order = rows[0];
    if (!order) return null;
    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
    return { order, items };
  } catch (error) {
    console.error("getOrderByCode failed", error);
    return null;
  }
}

export async function getOrders(limit = 50): Promise<Order[]> {
  try {
    return await db.select().from(orders).orderBy(desc(orders.id)).limit(limit);
  } catch (error) {
    console.error("getOrders failed", error);
    return [];
  }
}

export async function getMessages(limit = 50) {
  try {
    return await db.select().from(messages).orderBy(desc(messages.id)).limit(limit);
  } catch (error) {
    console.error("getMessages failed", error);
    return [];
  }
}

export async function getSubscribersCount() {
  try {
    const rows = await db.select({ count: sql<number>`count(*)::int` }).from(subscribers);
    return rows[0]?.count ?? 0;
  } catch {
    return 0;
  }
}

export async function getDashboardStats() {
  await ensureSeeded();
  try {
    const [orderStats] = await db
      .select({
        count: sql<number>`count(*)::int`,
        revenue: sql<number>`coalesce(sum(${orders.total}), 0)::bigint`,
        weight: sql<number>`coalesce(sum(${orders.goldWeight}), 0)::float`,
      })
      .from(orders);
    const [productStats] = await db
      .select({
        count: sql<number>`count(*)::int`,
        lowStock: sql<number>`count(*) filter (where ${products.stock} < 5)::int`,
      })
      .from(products);
    const [postStats] = await db.select({ count: sql<number>`count(*)::int` }).from(posts);
    const [messageStats] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(messages);
    return {
      orderCount: orderStats?.count ?? 0,
      revenue: Number(orderStats?.revenue ?? 0),
      goldWeight: Number(orderStats?.weight ?? 0),
      productCount: productStats?.count ?? 0,
      lowStock: productStats?.lowStock ?? 0,
      postCount: postStats?.count ?? 0,
      messageCount: messageStats?.count ?? 0,
      subscriberCount: await getSubscribersCount(),
    };
  } catch (error) {
    console.error("getDashboardStats failed", error);
    return {
      orderCount: 0,
      revenue: 0,
      goldWeight: 0,
      productCount: 0,
      lowStock: 0,
      postCount: 0,
      messageCount: 0,
      subscriberCount: 0,
    };
  }
}
