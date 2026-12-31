import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  categories as categoriesTable,
  products as productsTable,
  reviews as reviewsTable,
  posts as postsTable,
  orders as ordersTable,
} from "@/db/schema";
import {
  categories as seedCategories,
  products as seedProducts,
  posts as seedPosts,
  seedReviews,
  type CategoryData,
  type PostData,
  type ProductData,
} from "@/data/catalog-data";

export interface ReviewItem {
  id: number;
  productSlug: string;
  author: string;
  city: string;
  rating: number;
  title: string;
  comment: string;
  verified: boolean;
  createdAt: string;
}

export interface OrderItemView {
  slug: string;
  name: string;
  price: number;
  qty: number;
  image: string;
  color?: string;
}

export interface OrderView {
  orderNumber: string;
  trackingCode: string;
  customerName: string;
  phone: string;
  email: string;
  province: string;
  city: string;
  address: string;
  postalCode: string;
  shippingMethod: string;
  shippingLabel: string;
  shippingCost: number;
  paymentMethod: string;
  subtotal: number;
  discount: number;
  total: number;
  couponCode: string;
  notes: string;
  items: OrderItemView[];
  status: string;
  createdAt: string;
}

let seedPromise: Promise<boolean> | null = null;

async function doSeed(): Promise<boolean> {
  try {
    const existing = await db.select({ id: productsTable.id }).from(productsTable).limit(1);
    if (existing.length > 0) return true;

    await db
      .insert(categoriesTable)
      .values(seedCategories.map((c) => ({ ...c })))
      .onConflictDoNothing();

    await db
      .insert(productsTable)
      .values(
        seedProducts.map((p) => ({
          slug: p.slug,
          sku: p.sku,
          name: p.name,
          subtitle: p.subtitle,
          categorySlug: p.categorySlug,
          price: p.price,
          oldPrice: p.oldPrice ?? null,
          rating: p.rating,
          reviewsCount: p.reviewsCount,
          badge: p.badge ?? null,
          stock: p.stock,
          weight: p.weight,
          origin: p.origin,
          materials: p.materials,
          colors: p.colors,
          images: p.images,
          description: p.description,
          story: p.story,
          specs: p.specs,
          care: p.care,
          isFeatured: p.isFeatured,
          isBestseller: p.isBestseller,
        })),
      )
      .onConflictDoNothing();

    const reviewRows = seedReviews.map((r) => ({
      productSlug: r.productSlug,
      author: r.author,
      city: r.city,
      rating: r.rating,
      title: r.title,
      comment: r.comment,
      verified: r.verified,
      createdAt: new Date(Date.now() - r.daysAgo * 86400000),
    }));
    const fallbackReviews: typeof reviewRows = [];
    const slugsWithReviews = new Set(seedReviews.map((r) => r.productSlug));
    for (const p of seedProducts) {
      if (!slugsWithReviews.has(p.slug)) {
        fallbackReviews.push({
          productSlug: p.slug,
          author: "سارا ک. (مشتری نُحاس)",
          city: "تهران",
          rating: 5,
          title: "کیفیت خوب و بسته‌بندی تمیز",
          comment:
            "ظرف سفارش‌داده‌شده دقیقاً مطابق توضیحات بود، رنگش زیباتر از عکس است و در بسته‌بندی محکمی به دستم رسید.",
          verified: true,
          createdAt: new Date(Date.now() - 9 * 86400000),
        });
      }
    }
    await db.insert(reviewsTable).values([...reviewRows, ...fallbackReviews]);

    await db
      .insert(postsTable)
      .values(seedPosts.map((p) => ({ ...p })))
      .onConflictDoNothing();

    return true;
  } catch (err) {
    console.warn("[nohas] DB seed skipped (fallback data active):", (err as Error)?.message);
    return false;
  }
}

export async function ensureSeeded(): Promise<boolean> {
  // Static (GitHub Pages) build: no database, serve the bundled catalog.
  if (process.env.STATIC_EXPORT === "1") return false;
  if (!seedPromise) {
    seedPromise = doSeed().catch(() => false);
  }
  return seedPromise;
}

function mapProduct(row: typeof productsTable.$inferSelect): ProductData {
  return {
    slug: row.slug,
    sku: row.sku,
    name: row.name,
    subtitle: row.subtitle,
    categorySlug: row.categorySlug,
    price: row.price,
    oldPrice: row.oldPrice,
    rating: row.rating,
    reviewsCount: row.reviewsCount,
    badge: row.badge,
    stock: row.stock,
    weight: row.weight,
    origin: row.origin,
    materials: row.materials ?? [],
    colors: row.colors ?? [],
    images: row.images ?? [],
    description: row.description,
    story: row.story,
    specs: row.specs ?? [],
    care: row.care ?? [],
    isFeatured: row.isFeatured,
    isBestseller: row.isBestseller,
  };
}

export async function getAllProducts(): Promise<ProductData[]> {
  const ok = await ensureSeeded();
  if (ok) {
    try {
      const rows = await db.select().from(productsTable).orderBy(asc(productsTable.id));
      if (rows.length > 0) return rows.map(mapProduct);
    } catch {
      // fallback below
    }
  }
  return seedProducts;
}

export async function getCategories(): Promise<CategoryData[]> {
  const ok = await ensureSeeded();
  if (ok) {
    try {
      const rows = await db
        .select()
        .from(categoriesTable)
        .orderBy(asc(categoriesTable.sortOrder));
      if (rows.length > 0) {
        return rows.map((c) => ({
          slug: c.slug,
          name: c.name,
          tagline: c.tagline,
          description: c.description,
          image: c.image,
          accent: c.accent,
          sortOrder: c.sortOrder,
        }));
      }
    } catch {
      // fallback
    }
  }
  return seedCategories;
}

export async function getProductBySlug(slug: string): Promise<ProductData | null> {
  const all = await getAllProducts();
  return all.find((p) => p.slug === slug) ?? null;
}

export async function getBestsellers(limit = 6): Promise<ProductData[]> {
  const all = await getAllProducts();
  const marked = all.filter((p) => p.isBestseller);
  const rest = all.filter((p) => !p.isBestseller);
  return [...marked, ...rest].slice(0, limit);
}

export async function getRelatedProducts(product: ProductData, limit = 4): Promise<ProductData[]> {
  const all = await getAllProducts();
  const sameCat = all.filter(
    (p) => p.slug !== product.slug && p.categorySlug === product.categorySlug,
  );
  const others = all.filter(
    (p) => p.slug !== product.slug && p.categorySlug !== product.categorySlug,
  );
  return [...sameCat, ...others].slice(0, limit);
}

export async function getProductReviews(productSlug: string): Promise<ReviewItem[]> {
  const ok = await ensureSeeded();
  if (ok) {
    try {
      const rows = await db
        .select()
        .from(reviewsTable)
        .where(eq(reviewsTable.productSlug, productSlug))
        .orderBy(desc(reviewsTable.createdAt));
      if (rows.length > 0) {
        return rows.map((r) => ({
          id: r.id,
          productSlug: r.productSlug,
          author: r.author,
          city: r.city,
          rating: r.rating,
          title: r.title,
          comment: r.comment,
          verified: r.verified,
          createdAt: r.createdAt.toISOString(),
        }));
      }
    } catch {
      // fallback below
    }
  }
  return seedReviews
    .filter((r) => r.productSlug === productSlug)
    .map((r, idx) => ({
      id: idx + 1,
      productSlug: r.productSlug,
      author: r.author,
      city: r.city,
      rating: r.rating,
      title: r.title,
      comment: r.comment,
      verified: r.verified,
      createdAt: new Date(Date.now() - r.daysAgo * 86400000).toISOString(),
    }));
}

export async function getPosts(): Promise<PostData[]> {
  const ok = await ensureSeeded();
  if (ok) {
    try {
      const rows = await db.select().from(postsTable).orderBy(asc(postsTable.sortOrder));
      if (rows.length > 0) {
        return rows.map((p) => ({
          slug: p.slug,
          title: p.title,
          excerpt: p.excerpt,
          category: p.category,
          readMinutes: p.readMinutes,
          image: p.image,
          publishedAt: p.publishedAt,
          body: p.body ?? [],
          sortOrder: p.sortOrder,
        }));
      }
    } catch {
      // fallback
    }
  }
  return seedPosts;
}

export async function getPostBySlug(slug: string): Promise<PostData | null> {
  const all = await getPosts();
  return all.find((p) => p.slug === slug) ?? null;
}

export async function getOrderByNumber(orderNumber: string): Promise<OrderView | null> {
  if (process.env.STATIC_EXPORT === "1") return null;
  try {
    const rows = await db
      .select()
      .from(ordersTable)
      .where(eq(ordersTable.orderNumber, orderNumber.trim()))
      .limit(1);
    const r = rows[0];
    if (!r) return null;
    return {
      orderNumber: r.orderNumber,
      trackingCode: r.trackingCode,
      customerName: r.customerName,
      phone: r.phone,
      email: r.email,
      province: r.province,
      city: r.city,
      address: r.address,
      postalCode: r.postalCode,
      shippingMethod: r.shippingMethod,
      shippingLabel: r.shippingLabel,
      shippingCost: r.shippingCost,
      paymentMethod: r.paymentMethod,
      subtotal: r.subtotal,
      discount: r.discount,
      total: r.total,
      couponCode: r.couponCode,
      notes: r.notes,
      items: r.items ?? [],
      status: r.status,
      createdAt: r.createdAt.toISOString(),
    };
  } catch {
    return null;
  }
}
