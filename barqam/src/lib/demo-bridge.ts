/**
 * لایه‌ی ارتباط کلاینت با «سرور».
 *
 * - حالت عادی (Node.js + PostgreSQL): درخواست به مسیرهای /api/* ارسال می‌شود.
 * - حالت استاتیک (GitHub Pages، NEXT_PUBLIC_STATIC_EXPORT=1): سرور وجود ندارد؛
 *   کاتالوگ از catalog.json خوانده می‌شود و سفارش‌ها، نظرها و پیام‌ها در
 *   localStorage مرورگر ذخیره می‌شوند.
 */
import { computeTotals, couponDiscount, orderCode } from "@/lib/pricing";
import type { ProductDetail, ReviewData } from "@/lib/types";

export const IS_STATIC = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1";
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/* ───────────────────────── انواع ───────────────────────── */

export type Suggestion = {
  id: number;
  slug: string;
  name: string;
  brand: string;
  price: number;
  image: string | null;
};

export type CouponResult = {
  ok?: boolean;
  error?: string;
  code?: string;
  discount?: number;
  percent?: number;
};

export type OrderPayload = {
  items: { id: number; qty: number }[];
  customer: {
    name?: string;
    phone?: string;
    email?: string;
    province?: string;
    city?: string;
    address?: string;
    postalCode?: string;
    deliveryDate?: string;
    note?: string;
  };
  paymentMethod?: string;
  couponCode?: string;
  installation?: boolean;
};

export type DemoOrderItem = {
  id: number;
  name: string;
  brand: string;
  image: string | null;
  price: number;
  quantity: number;
};

export type DemoOrder = {
  id: number;
  code: string;
  customerName: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  status: string;
  paymentMethod: string;
  couponCode: string | null;
  itemsCount: number;
  subtotal: number;
  discount: number;
  shipping: number;
  installation: number;
  total: number;
  createdAt: string;
  items?: DemoOrderItem[];
};

export type TrackResult =
  | { ok: true; order: DemoOrder; items: DemoOrderItem[] }
  | { ok: false; error: string };

type DemoCoupon = {
  code: string;
  percent: number;
  maxDiscount: number;
  minSubtotal: number;
  active: boolean;
};

type Catalog = {
  products: ProductDetail[];
  coupons: DemoCoupon[];
  orders: (DemoOrder & { items: DemoOrderItem[] })[];
};

type StoredOrder = DemoOrder & { items: DemoOrderItem[] };

/* ─────────────────────── ابزار کمکی ─────────────────────── */

const LS_ORDERS = "barqam-demo-orders-v1";
const LS_REVIEWS = "barqam-demo-reviews-v1";
const LS_MESSAGES = "barqam-demo-messages-v1";
const LS_NEWSLETTER = "barqam-demo-newsletter-v1";

function readLS<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLS(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore quota errors */
  }
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return (await res.json()) as T;
}

let catalogPromise: Promise<Catalog> | null = null;

function loadCatalog(): Promise<Catalog> {
  if (!catalogPromise) {
    catalogPromise = fetch(`${BASE}/catalog.json`)
      .then((res) => {
        if (!res.ok) throw new Error("catalog unavailable");
        return res.json() as Promise<Catalog>;
      })
      .catch((error) => {
        catalogPromise = null;
        throw error;
      });
  }
  return catalogPromise;
}

/* ───────────────────────── جستجو ───────────────────────── */

export async function suggestProducts(term: string): Promise<Suggestion[]> {
  if (!IS_STATIC) {
    const res = await fetch(`/api/suggest?q=${encodeURIComponent(term)}`);
    return res.ok ? ((await res.json()) as Suggestion[]) : [];
  }
  const q = term.trim().toLowerCase();
  if (!q) return [];
  const { products } = await loadCatalog();
  return products
    .filter((p) => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q))
    .sort((a, b) => b.soldCount - a.soldCount)
    .slice(0, 6)
    .map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      brand: p.brand,
      price: p.price,
      image: p.image,
    }));
}

export async function fetchProductDetails(ids: number[]): Promise<ProductDetail[]> {
  if (ids.length === 0) return [];
  if (!IS_STATIC) {
    const res = await fetch(`/api/products/detail?ids=${ids.join(",")}`);
    const data = (await res.json()) as { ok?: boolean; items?: ProductDetail[] };
    return data.ok ? (data.items ?? []) : [];
  }
  const { products } = await loadCatalog();
  return ids
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is ProductDetail => Boolean(p));
}

/* ───────────────────────── کد تخفیف ───────────────────────── */

export async function checkCoupon(code: string, subtotal: number): Promise<CouponResult> {
  if (!IS_STATIC) return postJson<CouponResult>("/api/coupons", { code, subtotal });

  const value = code.trim().toUpperCase();
  if (!value) return { ok: false, error: "کد تخفیف را وارد کنید" };
  const { coupons } = await loadCatalog();
  const coupon = coupons.find((c) => c.code === value);
  if (!coupon || !coupon.active) return { ok: false, error: "این کد تخفیف معتبر نیست" };
  if (subtotal < coupon.minSubtotal) {
    return {
      ok: false,
      error: `حداقل مبلغ خرید برای این کد ${coupon.minSubtotal.toLocaleString("fa-IR")} تومان است`,
    };
  }
  return {
    ok: true,
    code: coupon.code,
    percent: coupon.percent,
    discount: couponDiscount(coupon, subtotal),
  };
}

/* ───────────────────────── سفارش ───────────────────────── */

export async function submitOrder(
  payload: OrderPayload,
): Promise<{ ok: boolean; code?: string; error?: string }> {
  if (!IS_STATIC) return postJson("/api/orders", payload);

  const items = payload.items.filter((i) => Number.isFinite(i.id) && i.qty > 0 && i.qty <= 99);
  if (items.length === 0) return { ok: false, error: "سبد خرید خالی است" };

  const c = payload.customer;
  const name = (c.name ?? "").trim();
  const phone = (c.phone ?? "").replace(/\s|-/g, "");
  const province = (c.province ?? "").trim();
  const city = (c.city ?? "").trim();
  const address = (c.address ?? "").trim();

  if (name.length < 3) return { ok: false, error: "نام و نام خانوادگی را کامل وارد کنید" };
  if (!/^09\d{9}$/.test(phone))
    return { ok: false, error: "شماره موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد" };
  if (address.length < 10) return { ok: false, error: "آدرس دقیق پستی را وارد کنید" };
  if (!province || !city) return { ok: false, error: "استان و شهر را انتخاب کنید" };

  const catalog = await loadCatalog();
  const lines: { product: ProductDetail; qty: number }[] = [];
  for (const item of items) {
    const product = catalog.products.find((p) => p.id === item.id);
    if (!product) return { ok: false, error: "یکی از محصولات سبد موجود نیست" };
    if (product.stock < item.qty) {
      return {
        ok: false,
        error: `موجودی «${product.name}» کافی نیست (${product.stock} عدد در انبار)`,
      };
    }
    lines.push({ product, qty: item.qty });
  }

  let discount = 0;
  let appliedCode: string | null = null;
  const couponCode = (payload.couponCode ?? "").trim().toUpperCase();
  if (couponCode) {
    const coupon = catalog.coupons.find((x) => x.code === couponCode && x.active);
    if (coupon) {
      const subtotal = lines.reduce((s, l) => s + l.product.price * l.qty, 0);
      discount = couponDiscount(coupon, subtotal);
      if (discount > 0) appliedCode = coupon.code;
    }
  }

  const totals = computeTotals(
    lines.map((l) => ({ price: l.product.price, qty: l.qty })),
    { discount, installation: Boolean(payload.installation) },
  );

  const paymentMethod = ["online", "installment", "cod"].includes(payload.paymentMethod ?? "")
    ? (payload.paymentMethod as string)
    : "online";

  const order: StoredOrder = {
    id: Date.now(),
    code: orderCode(),
    customerName: name,
    phone,
    province,
    city,
    address,
    status: paymentMethod === "cod" ? "processing" : "pending",
    paymentMethod,
    couponCode: appliedCode,
    itemsCount: totals.itemCount,
    subtotal: totals.subtotal,
    discount: totals.discount,
    shipping: totals.shipping,
    installation: totals.installation,
    total: totals.total,
    createdAt: new Date().toISOString(),
    items: lines.map((l, i) => ({
      id: i + 1,
      name: l.product.name,
      brand: l.product.brand,
      image: l.product.images[0] ?? null,
      price: l.product.price,
      quantity: l.qty,
    })),
  };

  writeLS(LS_ORDERS, [order, ...readLS<StoredOrder[]>(LS_ORDERS, [])]);
  return { ok: true, code: order.code };
}

export async function trackOrder(code: string, phone: string): Promise<TrackResult> {
  if (!IS_STATIC) {
    const res = await fetch(
      `/api/track?code=${encodeURIComponent(code.trim())}&phone=${encodeURIComponent(phone.trim())}`,
    );
    return (await res.json()) as TrackResult;
  }

  const wantedCode = code.trim().toUpperCase();
  const wantedPhone = phone.replace(/\s|-/g, "");
  if (!wantedCode || !wantedPhone) {
    return { ok: false, error: "کد پیگیری و شماره موبایل الزامی است" };
  }

  const local = readLS<StoredOrder[]>(LS_ORDERS, []);
  let found: StoredOrder | undefined = local.find(
    (o) => o.code === wantedCode && o.phone === wantedPhone,
  );
  if (!found) {
    const { orders } = await loadCatalog();
    found = orders.find((o) => o.code === wantedCode && o.phone === wantedPhone);
  }
  if (!found) return { ok: false, error: "سفارشی با این اطلاعات پیدا نشد" };
  return { ok: true, order: found, items: found.items };
}

/* ───────────────────────── نظرات ───────────────────────── */

export type ReviewPayload = {
  productSlug: string;
  author: string;
  city: string;
  rating: number;
  title: string;
  text: string;
  pros: string[];
  cons: string[];
};

export function getLocalReviews(slug: string): ReviewData[] {
  if (!IS_STATIC) return [];
  return readLS<(ReviewData & { slug: string })[]>(LS_REVIEWS, []).filter((r) => r.slug === slug);
}

export async function submitReview(payload: ReviewPayload): Promise<{ ok: boolean; error?: string }> {
  if (!IS_STATIC) return postJson("/api/reviews", payload);

  const name = payload.author.trim();
  const text = payload.text.trim();
  if (name.length < 3) return { ok: false, error: "نام باید حداقل ۳ حرف باشد" };
  if (text.length < 10) return { ok: false, error: "متن نظر باید حداقل ۱۰ حرف باشد" };
  if (!(payload.rating >= 1 && payload.rating <= 5))
    return { ok: false, error: "امتیاز باید بین ۱ تا ۵ باشد" };

  const review: ReviewData & { slug: string } = {
    id: Date.now(),
    slug: payload.productSlug,
    author: name,
    city: payload.city.trim() || null,
    rating: Math.round(payload.rating),
    title: payload.title.trim() || null,
    body: text,
    pros: payload.pros.slice(0, 6),
    cons: payload.cons.slice(0, 6),
    verified: false,
    createdAt: new Date().toISOString(),
  };
  writeLS(LS_REVIEWS, [review, ...readLS<unknown[]>(LS_REVIEWS, [])]);
  return { ok: true };
}

/* ───────────────────── پیام‌ها و خبرنامه ───────────────────── */

export type MessagePayload = {
  name: string;
  phone: string;
  email: string;
  subject: string;
  text: string;
};

export async function submitMessage(payload: MessagePayload): Promise<{ ok: boolean; error?: string }> {
  if (!IS_STATIC) return postJson("/api/messages", payload);

  const phone = payload.phone.replace(/\s/g, "");
  if (payload.name.trim().length < 3) return { ok: false, error: "نام را وارد کنید" };
  if (!payload.subject.trim()) return { ok: false, error: "موضوع پیام را انتخاب کنید" };
  if (payload.text.trim().length < 10)
    return { ok: false, error: "متن پیام باید حداقل ۱۰ نویسه باشد" };
  if (phone && !/^0\d{9,10}$/.test(phone)) return { ok: false, error: "شماره تماس معتبر نیست" };

  writeLS(LS_MESSAGES, [
    { ...payload, createdAt: new Date().toISOString() },
    ...readLS<unknown[]>(LS_MESSAGES, []),
  ]);
  return { ok: true };
}

export async function subscribeNewsletter(email: string): Promise<{ ok: boolean; error?: string }> {
  if (!IS_STATIC) return postJson("/api/newsletter", { email });

  const value = email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
    return { ok: false, error: "ایمیل وارد شده معتبر نیست" };
  }
  writeLS(LS_NEWSLETTER, [value, ...readLS<string[]>(LS_NEWSLETTER, [])]);
  return { ok: true };
}
