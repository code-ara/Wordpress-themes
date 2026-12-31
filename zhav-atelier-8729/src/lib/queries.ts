import { and, asc, desc, eq, gte, ilike, lte, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import { categories, orderItems, orders, products } from "@/db/schema";
import type { Order, OrderItem, Product } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";
import { effectivePrice, shippingFor } from "@/lib/utils";

export type ProductWithCategory = Product & {
  categorySlug: string;
  categoryName: string;
};

export type ShopFilters = {
  cat?: string;
  q?: string;
  sale?: boolean;
  inStock?: boolean;
  min?: number;
  max?: number;
  sort?: string;
};

const productSelect = {
  p: products,
  categorySlug: categories.slug,
  categoryName: categories.name,
};

function toWithCategory(rows: { p: Product; categorySlug: string; categoryName: string }[]) {
  return rows.map((r) => ({ ...r.p, categorySlug: r.categorySlug, categoryName: r.categoryName }));
}

export async function getCategoriesWithCounts() {
  await ensureSeeded();
  const rows = await db
    .select({
      id: categories.id,
      slug: categories.slug,
      name: categories.name,
      tagline: categories.tagline,
      image: categories.image,
      sort: categories.sort,
      count: sql<number>`count(${products.id})::int`,
    })
    .from(categories)
    .leftJoin(products, eq(products.categoryId, categories.id))
    .groupBy(categories.id)
    .orderBy(asc(categories.sort));
  return rows;
}

export async function listProducts(filters: ShopFilters): Promise<ProductWithCategory[]> {
  await ensureSeeded();
  const conditions = [];
  if (filters.cat) conditions.push(eq(categories.slug, filters.cat));
  if (filters.q) conditions.push(ilike(products.name, `%${filters.q}%`));
  if (filters.sale) conditions.push(sql`${products.salePrice} is not null`);
  if (filters.inStock) conditions.push(gte(products.stock, 1));
  const effPrice = sql<number>`coalesce(${products.salePrice}, ${products.price})`;
  if (filters.min !== undefined) conditions.push(gte(effPrice, filters.min));
  if (filters.max !== undefined) conditions.push(lte(effPrice, filters.max));

  let orderBy;
  switch (filters.sort) {
    case "cheap":
      orderBy = asc(effPrice);
      break;
    case "expensive":
      orderBy = desc(effPrice);
      break;
    case "popular":
      orderBy = desc(products.reviews);
      break;
    case "rating":
      orderBy = desc(products.rating);
      break;
    default:
      orderBy = desc(products.id);
  }

  const rows = await db
    .select(productSelect)
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(orderBy);
  return toWithCategory(rows);
}

export async function getFeaturedProducts(limit = 6): Promise<ProductWithCategory[]> {
  await ensureSeeded();
  const rows = await db
    .select(productSelect)
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(eq(products.featured, true))
    .orderBy(desc(products.reviews))
    .limit(limit);
  return toWithCategory(rows);
}

export async function getProductBySlug(slug: string): Promise<ProductWithCategory | null> {
  await ensureSeeded();
  const rows = await db
    .select(productSelect)
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(eq(products.slug, slug))
    .limit(1);
  return toWithCategory(rows)[0] ?? null;
}

export async function getRelatedProducts(
  categoryId: number,
  excludeId: number,
  limit = 3
): Promise<ProductWithCategory[]> {
  await ensureSeeded();
  const rows = await db
    .select(productSelect)
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(and(eq(products.categoryId, categoryId), ne(products.id, excludeId)))
    .orderBy(desc(products.rating))
    .limit(limit);
  if (rows.length < limit) {
    const extra = await db
      .select(productSelect)
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .where(ne(products.id, excludeId))
      .orderBy(desc(products.featured), desc(products.rating))
      .limit(limit + 1);
    const seen = new Set(rows.map((r) => r.p.id));
    for (const r of extra) {
      if (rows.length >= limit) break;
      if (!seen.has(r.p.id)) {
        rows.push(r);
        seen.add(r.p.id);
      }
    }
  }
  return toWithCategory(rows);
}

export async function getOrderByCode(
  code: string
): Promise<{ order: Order; items: OrderItem[] } | null> {
  await ensureSeeded();
  const orderRows = await db.select().from(orders).where(eq(orders.code, code)).limit(1);
  const order = orderRows[0];
  if (!order) return null;
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
  return { order, items };
}

export type CheckoutPayload = {
  customerName: string;
  phone: string;
  city: string;
  address: string;
  postalCode?: string;
  note?: string;
  paymentMethod: "online" | "cod";
  items: { productId: number; qty: number }[];
};

export async function createOrder(payload: CheckoutPayload): Promise<{ code: string }> {
  await ensureSeeded();
  return db.transaction(async (tx) => {
    let subtotal = 0;
    const resolved: { product: Product; qty: number }[] = [];

    for (const item of payload.items) {
      const rows = await tx
        .select()
        .from(products)
        .where(eq(products.id, item.productId))
        .limit(1);
      const product = rows[0];
      if (!product) throw new Error("یکی از کالاها دیگر موجود نیست.");
      const qty = Math.max(1, Math.min(20, Math.floor(item.qty)));
      if (product.stock < qty) {
        throw new Error(`موجودی «${product.name}» کافی نیست (فقط ${product.stock} عدد).`);
      }
      subtotal += effectivePrice(product) * qty;
      resolved.push({ product, qty });
    }

    const shipping = shippingFor(subtotal);
    const total = subtotal + shipping;
    const status = payload.paymentMethod === "online" ? "paid" : "pending";

    let code = "";
    for (let attempt = 0; attempt < 6; attempt++) {
      code = `ZV-${Math.floor(100000 + Math.random() * 900000)}`;
      const existing = await tx
        .select({ id: orders.id })
        .from(orders)
        .where(eq(orders.code, code))
        .limit(1);
      if (existing.length === 0) break;
      code = "";
    }
    if (!code) throw new Error("خطا در ایجاد کد سفارش؛ دوباره تلاش کنید.");

    const inserted = await tx
      .insert(orders)
      .values({
        code,
        customerName: payload.customerName,
        phone: payload.phone,
        city: payload.city,
        address: payload.address,
        postalCode: payload.postalCode || null,
        note: payload.note || null,
        paymentMethod: payload.paymentMethod,
        status,
        subtotal,
        shipping,
        total,
      })
      .returning({ id: orders.id });

    const orderId = inserted[0].id;

    for (const { product, qty } of resolved) {
      await tx.insert(orderItems).values({
        orderId,
        productId: product.id,
        name: product.name,
        image: product.image,
        price: effectivePrice(product),
        qty,
      });
      await tx
        .update(products)
        .set({ stock: product.stock - qty })
        .where(eq(products.id, product.id));
    }

    return { code };
  });
}