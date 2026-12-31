import { and, asc, desc, eq, gte, ilike, inArray, lte, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import {
  categories,
  orderItems,
  orders,
  products,
  reviews,
  type Category,
  type Order,
  type OrderItem,
  type Product,
  type Review,
} from "@/db/schema";
import { ensureSeeded } from "@/db/seed";

export const effectivePriceSql = sql<number>`coalesce(${products.salePrice}, ${products.price})`;

export type ProductFilters = {
  category?: string;
  brand?: string[];
  q?: string;
  sort?: string;
  min?: number;
  max?: number;
  limit?: number;
  offset?: number;
  featuredOnly?: boolean;
  inStockOnly?: boolean;
};

function buildProductWhere(filters: ProductFilters) {
  const where: SQL[] = [eq(products.isActive, true)];

  if (filters.category) where.push(eq(categories.slug, filters.category));
  if (filters.brand && filters.brand.length > 0) where.push(inArray(products.brand, filters.brand));
  if (filters.q) {
    const term = `%${filters.q}%`;
    const search = or(
      ilike(products.name, term),
      ilike(products.brand, term),
      ilike(products.shortDescription, term),
    );
    if (search) where.push(search);
  }
  if (typeof filters.min === "number") where.push(gte(effectivePriceSql, filters.min));
  if (typeof filters.max === "number") where.push(lte(effectivePriceSql, filters.max));
  if (filters.featuredOnly) where.push(eq(products.isFeatured, true));
  if (filters.inStockOnly) where.push(gte(products.stock, 1));

  return and(...where);
}

function orderByFor(sort?: string) {
  switch (sort) {
    case "cheap":
      return asc(effectivePriceSql);
    case "expensive":
      return desc(effectivePriceSql);
    case "popular":
      return desc(products.reviewCount);
    case "rating":
      return desc(products.rating);
    case "discount":
      return desc(sql`coalesce(${products.price} - ${products.salePrice}, 0)`);
    default:
      return desc(products.createdAt);
  }
}

export async function getCategories(): Promise<(Category & { productCount: number })[]> {
  await ensureSeeded();
  const rows = await db
    .select({
      id: categories.id,
      name: categories.name,
      slug: categories.slug,
      icon: categories.icon,
      description: categories.description,
      sortOrder: categories.sortOrder,
      productCount: sql<number>`count(${products.id})::int`,
    })
    .from(categories)
    .leftJoin(products, and(eq(products.categoryId, categories.id), eq(products.isActive, true)))
    .groupBy(categories.id)
    .orderBy(asc(categories.sortOrder));
  return rows;
}

export async function getProducts(
  filters: ProductFilters = {},
): Promise<{ items: Product[]; total: number }> {
  await ensureSeeded();
  const where = buildProductWhere(filters);
  const limit = filters.limit ?? 12;
  const offset = filters.offset ?? 0;

  const items = await db
    .select({ product: products })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(where)
    .orderBy(orderByFor(filters.sort))
    .limit(limit)
    .offset(offset);

  const countRows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(where);

  return { items: items.map((row) => row.product), total: countRows[0]?.count ?? 0 };
}

export async function getBrands(): Promise<string[]> {
  await ensureSeeded();
  const rows = await db
    .selectDistinct({ brand: products.brand })
    .from(products)
    .where(eq(products.isActive, true))
    .orderBy(asc(products.brand));
  return rows.map((row) => row.brand).filter(Boolean);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  await ensureSeeded();
  const rows = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
  return rows[0] ?? null;
}

export async function getProductById(id: number): Promise<Product | null> {
  const rows = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function getRelatedProducts(categoryId: number, excludeId: number, limit = 4) {
  return db
    .select()
    .from(products)
    .where(
      and(
        eq(products.categoryId, categoryId),
        eq(products.isActive, true),
        sql`${products.id} <> ${excludeId}`,
      ),
    )
    .orderBy(desc(products.reviewCount))
    .limit(limit);
}

export async function getProductReviews(productId: number): Promise<Review[]> {
  return db
    .select()
    .from(reviews)
    .where(and(eq(reviews.productId, productId), eq(reviews.isApproved, true)))
    .orderBy(desc(reviews.createdAt));
}

export async function getProductsByIds(ids: number[]): Promise<Product[]> {
  if (ids.length === 0) return [];
  return db.select().from(products).where(inArray(products.id, ids));
}

/* ----------------------------- admin queries ----------------------------- */

export async function getAdminStats() {
  await ensureSeeded();
  const [orderStats] = await db
    .select({
      orderCount: sql<number>`count(*)::int`,
      revenue: sql<number>`coalesce(sum(case when ${orders.status} <> 'canceled' then ${orders.total} else 0 end), 0)::bigint`,
      pending: sql<number>`count(case when ${orders.status} in ('pending','processing') then 1 end)::int`,
    })
    .from(orders);

  const [productStats] = await db
    .select({
      productCount: sql<number>`count(*)::int`,
      lowStock: sql<number>`count(case when ${products.stock} <= 5 then 1 end)::int`,
      inventoryValue: sql<number>`coalesce(sum(${products.stock} * coalesce(${products.salePrice}, ${products.price})), 0)::bigint`,
    })
    .from(products);

  const recentOrders = await db
    .select()
    .from(orders)
    .orderBy(desc(orders.createdAt))
    .limit(6);

  const topProducts = await db
    .select({
      name: products.name,
      slug: products.slug,
      stock: products.stock,
      reviewCount: products.reviewCount,
      imageUrl: products.imageUrl,
      sold: sql<number>`coalesce(sum(${orderItems.quantity}), 0)::int`,
    })
    .from(products)
    .leftJoin(orderItems, eq(orderItems.productId, products.id))
    .groupBy(products.id)
    .orderBy(desc(sql`coalesce(sum(${orderItems.quantity}), 0)`))
    .limit(5);

  const salesByCategory = await db
    .select({
      name: categories.name,
      total: sql<number>`coalesce(sum(${orderItems.quantity} * ${orderItems.price}), 0)::bigint`,
    })
    .from(categories)
    .leftJoin(products, eq(products.categoryId, categories.id))
    .leftJoin(orderItems, eq(orderItems.productId, products.id))
    .groupBy(categories.id)
    .orderBy(desc(sql`coalesce(sum(${orderItems.quantity} * ${orderItems.price}), 0)`));

  return {
    orderCount: Number(orderStats?.orderCount ?? 0),
    revenue: Number(orderStats?.revenue ?? 0),
    pending: Number(orderStats?.pending ?? 0),
    productCount: Number(productStats?.productCount ?? 0),
    lowStock: Number(productStats?.lowStock ?? 0),
    inventoryValue: Number(productStats?.inventoryValue ?? 0),
    recentOrders,
    topProducts: topProducts.map((row) => ({ ...row, sold: Number(row.sold) })),
    salesByCategory: salesByCategory.map((row) => ({ ...row, total: Number(row.total) })),
  };
}

export async function getAdminProducts(): Promise<
  (Product & { categoryName: string })[]
> {
  await ensureSeeded();
  const rows = await db
    .select({ product: products, categoryName: categories.name })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .orderBy(desc(products.createdAt));
  return rows.map((row) => ({ ...row.product, categoryName: row.categoryName }));
}

export async function getAdminOrders(): Promise<(Order & { itemCount: number })[]> {
  await ensureSeeded();
  const rows = await db
    .select({
      order: orders,
      itemCount: sql<number>`coalesce((select sum(${orderItems.quantity}) from ${orderItems} where ${orderItems.orderId} = ${orders.id}), 0)::int`,
    })
    .from(orders)
    .orderBy(desc(orders.createdAt));
  return rows.map((row) => ({ ...row.order, itemCount: row.itemCount }));
}

export async function getOrderById(
  id: number,
): Promise<{ order: Order; items: OrderItem[] } | null> {
  await ensureSeeded();
  const orderRows = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  const order = orderRows[0];
  if (!order) return null;
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
  return { order, items };
}

export async function getOrderByCode(
  code: string,
): Promise<{ order: Order; items: OrderItem[] } | null> {
  await ensureSeeded();
  const orderRows = await db.select().from(orders).where(eq(orders.code, code)).limit(1);
  const order = orderRows[0];
  if (!order) return null;
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
  return { order, items };
}
