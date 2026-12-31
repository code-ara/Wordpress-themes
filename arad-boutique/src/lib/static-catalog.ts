import type { Category, Order, OrderItem, Post, Product, Review } from "@/db/schema";
import { calcShipping, PAID_STATUSES, sortSizes } from "./constants";
import { asset, effectivePrice } from "./format";
export type ShopFilters = { q?: string; category?: string; min?: number; max?: number; sizes?: string[]; colors?: string[]; sale?: boolean; inStock?: boolean; sort?: string; page?: number };
import type { ProductRow } from "./queries";
import type { CardProduct, NavCategory, ProductColor, ProductDetail } from "./types";
import { reviewPool, seedCategories, seedCoupons, seedOrders, seedPosts, seedProducts } from "./seed-data";

const DAY = 86_400_000;
const HOUR = 3_600_000;
const NEW_WINDOW = 10 * DAY;
const BASE_TIME = Date.UTC(2026, 11, 30, 12, 0, 0);

export const STATIC_CATEGORIES: Category[] = seedCategories.map((c, idx) => ({
  id: idx + 1,
  slug: c.slug,
  name: c.name,
  description: c.description,
  image: asset(c.image),
  sortOrder: c.sortOrder,
  createdAt: new Date(BASE_TIME - 60 * DAY),
}));

const CAT_BY_SLUG = new Map(STATIC_CATEGORIES.map((c) => [c.slug, c]));

export const STATIC_PRODUCTS: ProductRow[] = seedProducts.map((p, idx) => {
  const cat = CAT_BY_SLUG.get(p.category) ?? null;
  const reviewCount = [3, 2, 0, 1][idx % 4];
  let ratingAvg = 0;
  if (reviewCount > 0) {
    let sum = 0;
    for (let k = 0; k < reviewCount; k++) {
      sum += reviewPool[(idx * 3 + k) % reviewPool.length].rating;
    }
    ratingAvg = sum / reviewCount;
  }
  const product: ProductRow = {
    id: idx + 1,
    slug: p.slug,
    name: p.name,
    shortDescription: p.shortDescription,
    description: p.description,
    price: p.price,
    salePrice: p.salePrice ?? null,
    categoryId: cat?.id ?? null,
    images: p.images.map((img) => asset(img)),
    sizes: p.sizes,
    colors: p.colors,
    stock: p.stock,
    sku: p.sku,
    material: p.material,
    brand: p.brand,
    featured: p.featured ?? false,
    status: "publish",
    salesCount: p.salesCount,
    ratingAvg,
    ratingCount: reviewCount,
    createdAt: new Date(BASE_TIME - p.daysAgo * DAY - HOUR),
    updatedAt: new Date(BASE_TIME - p.daysAgo * DAY),
    categoryName: cat?.name ?? null,
    categorySlug: cat?.slug ?? null,
  };
  return product;
});

export const STATIC_POSTS: Post[] = seedPosts.map((p, idx) => ({
  id: idx + 1,
  slug: p.slug,
  title: p.title,
  excerpt: p.excerpt,
  content: p.content,
  cover: asset(p.cover),
  author: p.author,
  status: "publish",
  createdAt: new Date(BASE_TIME - p.daysAgo * DAY),
  updatedAt: new Date(BASE_TIME - p.daysAgo * DAY),
}));

export const STATIC_COUPONS = seedCoupons.map((c, idx) => ({
  id: idx + 1,
  code: c.code,
  type: c.type,
  amount: c.amount,
  minTotal: c.minTotal,
  description: c.description,
  active: true,
  usageCount: [14, 9, 5][idx % 3] ?? 0,
  createdAt: new Date(BASE_TIME - (idx + 5) * DAY),
}));

export function staticToCard(p: ProductRow): CardProduct {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    image: p.images[0] ?? asset("/images/placeholder.svg"),
    image2: p.images[1] ?? null,
    price: p.price,
    salePrice: p.salePrice,
    categoryName: p.categoryName,
    ratingAvg: p.ratingAvg,
    ratingCount: p.ratingCount,
    colors: p.colors,
    sizes: sortSizes(p.sizes),
    stock: p.stock,
    isNew: BASE_TIME - new Date(p.createdAt).getTime() < NEW_WINDOW,
  };
}

export function staticToDetail(p: ProductRow): ProductDetail {
  return {
    ...staticToCard(p),
    images: p.images.length ? p.images : [asset("/images/placeholder.svg")],
    shortDescription: p.shortDescription,
    description: p.description,
    sku: p.sku,
    material: p.material,
    brand: p.brand,
    categorySlug: p.categorySlug,
  };
}

export function staticCategoriesWithCounts(): NavCategory[] {
  return STATIC_CATEGORIES.map((c) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    description: c.description,
    image: c.image,
    count: STATIC_PRODUCTS.filter((p) => p.categoryId === c.id).length,
  }));
}

export function staticHomeData() {
  const byNewest = [...STATIC_PRODUCTS].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime() || b.id - a.id,
  );
  const onSale = STATIC_PRODUCTS.filter((p) => p.salePrice !== null && p.stock > 0)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 4);
  const bestSellers = [...STATIC_PRODUCTS].sort((a, b) => b.salesCount - a.salesCount).slice(0, 8);
  const featured = byNewest.filter((p) => p.featured).slice(0, 8);
  return {
    latest: byNewest.slice(0, 8).map(staticToCard),
    onSale: onSale.map(staticToCard),
    bestSellers: bestSellers.map(staticToCard),
    featured: featured.map(staticToCard),
  };
}

export function staticFilterOptions(): {
  sizes: string[];
  colors: ProductColor[];
  minPrice: number;
  maxPrice: number;
} {
  const sizeSet = new Set<string>();
  const colorMap = new Map<string, ProductColor>();
  let minPrice = Infinity;
  let maxPrice = 0;
  for (const p of STATIC_PRODUCTS) {
    p.sizes.forEach((s) => sizeSet.add(s));
    p.colors.forEach((c) => {
      if (!colorMap.has(c.name)) colorMap.set(c.name, c);
    });
    const eff = effectivePrice(p);
    if (eff < minPrice) minPrice = eff;
    if (eff > maxPrice) maxPrice = eff;
  }
  return {
    sizes: sortSizes([...sizeSet]),
    colors: [...colorMap.values()].sort((a, b) => a.name.localeCompare(b.name, "fa")),
    minPrice: minPrice === Infinity ? 0 : minPrice,
    maxPrice,
  };
}

export function staticFilterProducts(f: ShopFilters): CardProduct[] {
  let list = [...STATIC_PRODUCTS];
  if (f.q) {
    const q = f.q.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        (p.categoryName ?? "").toLowerCase().includes(q),
    );
  }
  if (f.category) list = list.filter((p) => p.categorySlug === f.category);
  if (f.min != null && Number.isFinite(f.min)) list = list.filter((p) => effectivePrice(p) >= f.min!);
  if (f.max != null && Number.isFinite(f.max)) list = list.filter((p) => effectivePrice(p) <= f.max!);
  if (f.sizes?.length) list = list.filter((p) => f.sizes!.some((s) => p.sizes.includes(s)));
  if (f.colors?.length) list = list.filter((p) => f.colors!.some((c) => p.colors.some((pc) => pc.name === c)));
  if (f.sale) list = list.filter((p) => p.salePrice !== null);
  if (f.inStock) list = list.filter((p) => p.stock > 0);

  switch (f.sort) {
    case "price-asc":
      list.sort((a, b) => effectivePrice(a) - effectivePrice(b) || b.id - a.id);
      break;
    case "price-desc":
      list.sort((a, b) => effectivePrice(b) - effectivePrice(a) || b.id - a.id);
      break;
    case "popular":
      list.sort((a, b) => b.salesCount - a.salesCount || b.id - a.id);
      break;
    case "rating":
      list.sort((a, b) => b.ratingAvg - a.ratingAvg || b.ratingCount - a.ratingCount || b.id - a.id);
      break;
    default:
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime() || b.id - a.id);
  }
  return list.map(staticToCard);
}

export function staticProductBySlug(slug: string): ProductRow | null {
  return STATIC_PRODUCTS.find((p) => p.slug === slug) ?? null;
}

export function staticRelatedProducts(p: ProductRow, limit = 4): CardProduct[] {
  return STATIC_PRODUCTS.filter((x) => x.id !== p.id && (!p.categoryId || x.categoryId === p.categoryId))
    .sort((a, b) => b.salesCount - a.salesCount)
    .slice(0, limit)
    .map(staticToCard);
}

export function staticApprovedReviews(productId: number): Review[] {
  const idx = productId - 1;
  const count = [3, 2, 0, 1][idx % 4];
  const out: Review[] = [];
  for (let k = 0; k < count; k++) {
    const r = reviewPool[(idx * 3 + k) % reviewPool.length];
    out.push({
      id: productId * 100 + k + 1,
      productId,
      name: r.name,
      email: "",
      rating: r.rating,
      comment: r.comment,
      approved: true,
      createdAt: new Date(BASE_TIME - (k + 1) * 2 * DAY - idx * HOUR),
    });
  }
  return out.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function staticRecentReviews(limit = 3) {
  const all: { id: number; name: string; rating: number; comment: string; productName: string; productSlug: string; createdAt: Date }[] = [];
  for (const p of STATIC_PRODUCTS) {
    for (const r of staticApprovedReviews(p.id)) {
      if (r.rating >= 5) {
        all.push({
          id: r.id,
          name: r.name,
          rating: r.rating,
          comment: r.comment,
          productName: p.name,
          productSlug: p.slug,
          createdAt: r.createdAt,
        });
      }
    }
  }
  return all
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, limit)
    .map(({ id, name, rating, comment, productName, productSlug }) => ({ id, name, rating, comment, productName, productSlug }));
}

export function staticSearchProducts(q: string, limit = 6): CardProduct[] {
  return staticFilterProducts({ q }).sort((a, b) => b.ratingCount - a.ratingCount).slice(0, limit);
}

export function staticSampleOrders(): { order: Order; items: OrderItem[] }[] {
  const bySlug = new Map(STATIC_PRODUCTS.map((p) => [p.slug, p]));
  return seedOrders.map((o, i) => {
    const id = i + 1;
    const lines = o.items
      .map((it) => {
        const p = bySlug.get(it.slug);
        return p ? { p, ...it, price: effectivePrice(p) } : null;
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
    const subtotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);
    const shippingCost = calcShipping(o.shippingMethod, subtotal) ?? 0;
    const created = new Date(BASE_TIME - o.daysAgo * DAY - 5 * HOUR);
    return {
      order: {
        id,
        orderKey: `wc_demo_order_${String(id).padStart(4, "0")}`,
        status: o.status,
        customerName: o.customerName,
        phone: o.phone,
        email: o.email,
        province: o.province,
        city: o.city,
        address: o.address,
        postalCode: o.postalCode,
        notes: "",
        paymentMethod: o.paymentMethod,
        shippingMethod: o.shippingMethod,
        subtotal,
        discount: 0,
        shippingCost,
        total: subtotal + shippingCost,
        couponCode: null,
        paidAt: PAID_STATUSES.includes(o.status) && o.paymentMethod === "online" ? created : null,
        createdAt: created,
        updatedAt: created,
      },
      items: lines.map((l, k) => ({
        id: id * 100 + k + 1,
        orderId: id,
        productId: l.p.id,
        productName: l.p.name,
        image: l.p.images[0] ?? "",
        price: l.price,
        quantity: l.quantity,
        size: l.size,
        color: l.color,
      })),
    };
  });
}

export const PER_PAGE = 12;
