import { and, asc, desc, eq, getTableColumns, gt, ilike, isNotNull, lt, ne, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { categories, orderItems, orders, products, reviews, type Category, type Product } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";

export type ProductRow = Product & { categoryName: string; categorySlug: string };
export type CategoryWithCount = Category & { productCount: number };

const productColumns = {
  ...getTableColumns(products),
  categoryName: categories.name,
  categorySlug: categories.slug,
};

const effectivePriceSql = sql<number>`coalesce(${products.salePrice}, ${products.price})`;

export async function getCategories(): Promise<CategoryWithCount[]> {
  await ensureSeeded();
  return db
    .select({
      ...getTableColumns(categories),
      productCount: sql<number>`count(${products.id})::int`,
    })
    .from(categories)
    .leftJoin(products, and(eq(products.categoryId, categories.id), eq(products.isActive, true)))
    .groupBy(categories.id)
    .orderBy(asc(categories.sortOrder), asc(categories.id));
}

export type ProductFilters = {
  category?: string;
  q?: string;
  min?: number;
  max?: number;
  sale?: boolean;
};

function normalizeQuery(q: string): string {
  return q
    .trim()
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\\%_]/g, (m) => `\\${m}`)
    .slice(0, 60);
}

export async function listProducts(filters: ProductFilters = {}): Promise<ProductRow[]> {
  await ensureSeeded();
  const where: (SQL | undefined)[] = [eq(products.isActive, true)];
  if (filters.category) where.push(eq(categories.slug, filters.category));
  if (filters.q) {
    const pattern = `%${normalizeQuery(filters.q)}%`;
    where.push(
      or(ilike(products.name, pattern), ilike(products.description, pattern), ilike(categories.name, pattern)),
    );
  }
  if (typeof filters.min === "number") where.push(sql`${effectivePriceSql} >= ${filters.min}`);
  if (typeof filters.max === "number") where.push(sql`${effectivePriceSql} < ${filters.max}`);
  if (filters.sale) where.push(and(isNotNull(products.salePrice), lt(products.salePrice, products.price)));

  return db
    .select(productColumns)
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(and(...where))
    .orderBy(desc(products.createdAt), desc(products.id));
}

export async function getFeaturedProducts(limit = 8): Promise<ProductRow[]> {
  await ensureSeeded();
  return db
    .select(productColumns)
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(and(eq(products.isActive, true), eq(products.featured, true)))
    .orderBy(desc(products.soldCount), desc(products.id))
    .limit(limit);
}

export async function getSaleProducts(limit = 4): Promise<ProductRow[]> {
  await ensureSeeded();
  return db
    .select(productColumns)
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(
      and(
        eq(products.isActive, true),
        isNotNull(products.salePrice),
        lt(products.salePrice, products.price),
        gt(products.stock, 0),
      ),
    )
    .orderBy(desc(sql`(${products.price} - ${products.salePrice})::float / ${products.price}`))
    .limit(limit);
}

export async function getProductBySlug(slug: string): Promise<ProductRow | null> {
  await ensureSeeded();
  const [row] = await db
    .select(productColumns)
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(and(eq(products.slug, slug), eq(products.isActive, true)))
    .limit(1);
  return row ?? null;
}

export async function getRelatedProducts(product: ProductRow, limit = 4): Promise<ProductRow[]> {
  const sameCategory = await db
    .select(productColumns)
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(and(eq(products.isActive, true), eq(products.categoryId, product.categoryId), ne(products.id, product.id)))
    .orderBy(desc(products.soldCount))
    .limit(limit);
  if (sameCategory.length >= limit) return sameCategory;

  const filler = await db
    .select(productColumns)
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(and(eq(products.isActive, true), ne(products.categoryId, product.categoryId)))
    .orderBy(desc(products.soldCount))
    .limit(limit - sameCategory.length);
  return [...sameCategory, ...filler];
}

export async function getApprovedReviews(productId: number) {
  return db
    .select()
    .from(reviews)
    .where(and(eq(reviews.productId, productId), eq(reviews.approved, true)))
    .orderBy(desc(reviews.createdAt));
}

export async function getOrderByCode(code: string) {
  await ensureSeeded();
  const [order] = await db.select().from(orders).where(eq(orders.code, code)).limit(1);
  if (!order) return null;
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id)).orderBy(asc(orderItems.id));
  return { order, items };
}
