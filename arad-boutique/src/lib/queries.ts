import {
  and,
  asc,
  desc,
  eq,
  getTableColumns,
  gte,
  ilike,
  isNotNull,
  lte,
  ne,
  or,
  sql,
  type SQL,
} from "drizzle-orm";
import { db } from "@/db";
import { categories, products, reviews, type Product } from "@/db/schema";
import { sortSizes } from "./constants";
import { asset, IS_STATIC } from "./format";
import { ensureSeeded } from "./seed";
import {
  STATIC_PRODUCTS,
  staticApprovedReviews,
  staticCategoriesWithCounts,
  staticFilterOptions,
  staticFilterProducts,
  staticHomeData,
  staticProductBySlug,
  staticRecentReviews,
  staticRelatedProducts,
  staticSearchProducts,
  staticToCard,
  staticToDetail,
} from "./static-catalog";
import type { CardProduct, NavCategory, ProductColor, ProductDetail } from "./types";

const priceExpr = sql`coalesce(${products.salePrice}, ${products.price})`;

const productSelect = {
  ...getTableColumns(products),
  categoryName: categories.name,
  categorySlug: categories.slug,
};

export type ProductRow = Product & { categoryName: string | null; categorySlug: string | null };

function selectProducts() {
  return db
    .select(productSelect)
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id));
}

const NEW_WINDOW = 10 * 86_400_000;

export function toCard(p: ProductRow): CardProduct {
  if (IS_STATIC) return staticToCard(p);
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    image: asset(p.images[0] ?? "/images/placeholder.svg"),
    image2: p.images[1] ? asset(p.images[1]) : null,
    price: p.price,
    salePrice: p.salePrice,
    categoryName: p.categoryName,
    ratingAvg: p.ratingAvg,
    ratingCount: p.ratingCount,
    colors: p.colors,
    sizes: sortSizes(p.sizes),
    stock: p.stock,
    isNew: Date.now() - new Date(p.createdAt).getTime() < NEW_WINDOW,
  };
}

export function toDetail(p: ProductRow): ProductDetail {
  if (IS_STATIC) return staticToDetail(p);
  return {
    ...toCard(p),
    images: (p.images.length ? p.images : ["/images/placeholder.svg"]).map((img) => asset(img)),
    shortDescription: p.shortDescription,
    description: p.description,
    sku: p.sku,
    material: p.material,
    brand: p.brand,
    categorySlug: p.categorySlug,
  };
}

export async function getCategoriesWithCounts(): Promise<NavCategory[]> {
  if (IS_STATIC) return staticCategoriesWithCounts();
  await ensureSeeded();
  const rows = await db
    .select({
      id: categories.id,
      slug: categories.slug,
      name: categories.name,
      description: categories.description,
      image: categories.image,
      count: sql<number>`count(${products.id})::int`,
    })
    .from(categories)
    .leftJoin(products, and(eq(products.categoryId, categories.id), eq(products.status, "publish")))
    .groupBy(categories.id)
    .orderBy(asc(categories.sortOrder), asc(categories.id));
  return rows.map((c) => ({ ...c, image: asset(c.image) }));
}

export async function getHomeData() {
  if (IS_STATIC) return staticHomeData();
  await ensureSeeded();
  const pub = eq(products.status, "publish");
  const [latest, onSale, bestSellers, featured] = await Promise.all([
    selectProducts().where(pub).orderBy(desc(products.createdAt), desc(products.id)).limit(8),
    selectProducts()
      .where(and(pub, isNotNull(products.salePrice), sql`${products.stock} > 0`))
      .orderBy(desc(products.updatedAt))
      .limit(4),
    selectProducts().where(pub).orderBy(desc(products.salesCount)).limit(8),
    selectProducts()
      .where(and(pub, eq(products.featured, true)))
      .orderBy(desc(products.createdAt))
      .limit(8),
  ]);
  return {
    latest: latest.map(toCard),
    onSale: onSale.map(toCard),
    bestSellers: bestSellers.map(toCard),
    featured: featured.map(toCard),
  };
}

export type ShopFilters = {
  q?: string;
  category?: string;
  min?: number;
  max?: number;
  sizes?: string[];
  colors?: string[];
  sale?: boolean;
  inStock?: boolean;
  sort?: string;
  page?: number;
};

export const PER_PAGE = 12;

export async function getShopProducts(f: ShopFilters) {
  if (IS_STATIC) {
    const all = staticFilterProducts(f);
    const pageCount = Math.max(1, Math.ceil(all.length / PER_PAGE));
    const page = Math.min(Math.max(1, f.page ?? 1), pageCount);
    return {
      items: all.slice((page - 1) * PER_PAGE, page * PER_PAGE),
      total: all.length,
      page,
      pageCount,
      perPage: PER_PAGE,
    };
  }
  await ensureSeeded();
  const conds: SQL[] = [eq(products.status, "publish")];
  if (f.q) {
    const like = `%${f.q}%`;
    const searchCond = or(
      ilike(products.name, like),
      ilike(products.shortDescription, like),
      ilike(products.sku, like),
      ilike(categories.name, like),
    );
    if (searchCond) conds.push(searchCond);
  }
  if (f.category) conds.push(eq(categories.slug, f.category));
  if (f.min != null && Number.isFinite(f.min)) conds.push(gte(priceExpr, f.min));
  if (f.max != null && Number.isFinite(f.max)) conds.push(lte(priceExpr, f.max));
  if (f.sizes?.length) {
    const c = or(...f.sizes.map((s) => sql`${products.sizes} @> ${JSON.stringify([s])}::jsonb`));
    if (c) conds.push(c);
  }
  if (f.colors?.length) {
    const c = or(...f.colors.map((name) => sql`${products.colors} @> ${JSON.stringify([{ name }])}::jsonb`));
    if (c) conds.push(c);
  }
  if (f.sale) conds.push(isNotNull(products.salePrice));
  if (f.inStock) conds.push(sql`${products.stock} > 0`);
  const where = and(...conds);

  let order: SQL[];
  switch (f.sort) {
    case "price-asc":
      order = [asc(priceExpr), desc(products.id)];
      break;
    case "price-desc":
      order = [desc(priceExpr), desc(products.id)];
      break;
    case "popular":
      order = [desc(products.salesCount), desc(products.id)];
      break;
    case "rating":
      order = [desc(products.ratingAvg), desc(products.ratingCount), desc(products.id)];
      break;
    default:
      order = [desc(products.createdAt), desc(products.id)];
  }

  const [{ total }] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(where);

  const pageCount = Math.max(1, Math.ceil(total / PER_PAGE));
  const page = Math.min(Math.max(1, f.page ?? 1), pageCount);
  const rows = await selectProducts()
    .where(where)
    .orderBy(...order)
    .limit(PER_PAGE)
    .offset((page - 1) * PER_PAGE);

  return { items: rows.map(toCard), total, page, pageCount, perPage: PER_PAGE };
}

export async function getFilterOptions(): Promise<{
  sizes: string[];
  colors: ProductColor[];
  minPrice: number;
  maxPrice: number;
}> {
  if (IS_STATIC) return staticFilterOptions();
  await ensureSeeded();
  const [sizeRes, colorRes, priceRes] = await Promise.all([
    db.execute<{ size: string }>(
      sql`select distinct jsonb_array_elements_text(sizes) as size from products where status = 'publish'`,
    ),
    db.execute<{ name: string; hex: string }>(
      sql`select distinct on (c->>'name') c->>'name' as name, c->>'hex' as hex
          from products, jsonb_array_elements(products.colors) c
          where products.status = 'publish' order by c->>'name'`,
    ),
    db.execute<{ min: number; max: number }>(
      sql`select coalesce(min(coalesce(sale_price, price)), 0)::float8 as min,
                 coalesce(max(coalesce(sale_price, price)), 0)::float8 as max
          from products where status = 'publish'`,
    ),
  ]);
  return {
    sizes: sortSizes(sizeRes.rows.map((r) => r.size)),
    colors: colorRes.rows.map((r) => ({ name: r.name, hex: r.hex })),
    minPrice: Number(priceRes.rows[0]?.min ?? 0),
    maxPrice: Number(priceRes.rows[0]?.max ?? 0),
  };
}

export async function getProductBySlug(slug: string): Promise<ProductRow | null> {
  if (IS_STATIC) return staticProductBySlug(slug);
  await ensureSeeded();
  const [row] = await selectProducts()
    .where(and(eq(products.slug, slug), eq(products.status, "publish")))
    .limit(1);
  return row ?? null;
}

export async function getRelatedProducts(p: ProductRow, limit = 4): Promise<CardProduct[]> {
  if (IS_STATIC) return staticRelatedProducts(p, limit);
  const rows = await selectProducts()
    .where(
      and(
        eq(products.status, "publish"),
        ne(products.id, p.id),
        p.categoryId ? eq(products.categoryId, p.categoryId) : sql`true`,
      ),
    )
    .orderBy(desc(products.salesCount))
    .limit(limit);
  return rows.map(toCard);
}

export async function getApprovedReviews(productId: number) {
  if (IS_STATIC) {
    return staticApprovedReviews(productId).map((r) => ({
      id: r.id,
      name: r.name,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt,
    }));
  }
  return db
    .select({
      id: reviews.id,
      name: reviews.name,
      rating: reviews.rating,
      comment: reviews.comment,
      createdAt: reviews.createdAt,
    })
    .from(reviews)
    .where(and(eq(reviews.productId, productId), eq(reviews.approved, true)))
    .orderBy(desc(reviews.createdAt));
}

export async function getRecentReviews(limit = 3) {
  if (IS_STATIC) return staticRecentReviews(limit);
  await ensureSeeded();
  return db
    .select({
      id: reviews.id,
      name: reviews.name,
      rating: reviews.rating,
      comment: reviews.comment,
      productName: products.name,
      productSlug: products.slug,
    })
    .from(reviews)
    .innerJoin(products, eq(reviews.productId, products.id))
    .where(and(eq(reviews.approved, true), gte(reviews.rating, 5)))
    .orderBy(desc(reviews.createdAt))
    .limit(limit);
}

export async function searchProducts(q: string, limit = 6) {
  if (IS_STATIC) return staticSearchProducts(q, limit);
  await ensureSeeded();
  const like = `%${q}%`;
  const rows = await selectProducts()
    .where(
      and(
        eq(products.status, "publish"),
        or(ilike(products.name, like), ilike(products.sku, like), ilike(categories.name, like)),
      ),
    )
    .orderBy(desc(products.salesCount))
    .limit(limit);
  return rows.map(toCard);
}

export { STATIC_PRODUCTS };
