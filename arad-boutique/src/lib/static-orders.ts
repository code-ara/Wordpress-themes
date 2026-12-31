import type { Order, OrderItem, Review } from "@/db/schema";
import {
  calcDiscount,
  calcShipping,
  ORDER_STATUSES,
  PAID_STATUSES,
  PAYMENT_METHODS,
  PROVINCES,
  SHIPPING_METHODS,
  type CouponInfo,
} from "./constants";
import {
  effectivePrice,
  formatPrice,
  normalizePhone,
  orderNumber,
  parseOrderNumber,
  toEnDigits,
  toFaDigits,
} from "./format";
import { reviewPool, seedCoupons, seedOrders, seedProducts } from "./seed-data";

const ORDERS_KEY = "arad_static_orders_v1";
const REVIEWS_KEY = "arad_static_reviews_v1";
const STOCK_KEY = "arad_static_stock_v1";

export type StoredOrder = { order: Order; items: OrderItem[] };

export type StaticCouponValidation =
  | { ok: true; coupon: CouponInfo; discount: number; message: string }
  | { ok: false; error: string };

export function validateStaticCoupon(code: string, subtotal: number): StaticCouponValidation {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return { ok: false, error: "لطفاً کد تخفیف را وارد کنید." };
  const found = seedCoupons.find((c) => c.code.toUpperCase() === normalized);
  if (!found) return { ok: false, error: `کد تخفیف «${code.trim()}» وجود ندارد یا منقضی شده است.` };
  const coupon: CouponInfo = {
    code: found.code,
    type: found.type === "fixed" ? "fixed" : "percent",
    amount: found.amount,
    minTotal: found.minTotal,
  };
  if (subtotal < coupon.minTotal) {
    return { ok: false, error: `حداقل مبلغ سفارش برای استفاده از این کد ${formatPrice(coupon.minTotal)} است.` };
  }
  return {
    ok: true,
    coupon,
    discount: calcDiscount(coupon, subtotal),
    message: "کد تخفیف با موفقیت اعمال شد.",
  };
}

function buildSeedOrders(): StoredOrder[] {
  const bySlug = new Map(seedProducts.map((p, idx) => [p.slug, { ...p, id: idx + 1 }]));
  const now = Date.now();
  const DAY = 86_400_000;
  const HOUR = 3_600_000;

  return seedOrders.map((o, i) => {
    const id = i + 1;
    const lines = o.items
      .map((it) => {
        const p = bySlug.get(it.slug);
        return p ? { p, ...it, price: effectivePrice({ price: p.price, salePrice: p.salePrice ?? null }) } : null;
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
    const subtotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);
    const shippingCost = calcShipping(o.shippingMethod, subtotal) ?? 0;
    const created = new Date(now - o.daysAgo * DAY - 5 * HOUR);
    const order: Order = {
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
    };
    const items: OrderItem[] = lines.map((l, k) => ({
      id: id * 100 + k + 1,
      orderId: id,
      productId: l.p.id,
      productName: l.p.name,
      image: l.p.images[0] ?? "",
      price: l.price,
      quantity: l.quantity,
      size: l.size,
      color: l.color,
    }));
    return { order, items };
  });
}

export function loadStaticOrders(): StoredOrder[] {
  const defaults = buildSeedOrders();
  if (typeof window === "undefined") return defaults;
  try {
    const raw = window.localStorage.getItem(ORDERS_KEY);
    if (!raw) {
      window.localStorage.setItem(ORDERS_KEY, JSON.stringify(defaults));
      return defaults;
    }
    const parsed = JSON.parse(raw) as StoredOrder[];
    if (!Array.isArray(parsed) || !parsed.length) return defaults;
    return parsed.map((entry) => ({
      order: {
        ...entry.order,
        paidAt: entry.order.paidAt ? new Date(entry.order.paidAt) : null,
        createdAt: new Date(entry.order.createdAt),
        updatedAt: new Date(entry.order.updatedAt),
      },
      items: entry.items ?? [],
    }));
  } catch {
    return defaults;
  }
}

function saveStaticOrders(list: StoredOrder[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ORDERS_KEY, JSON.stringify(list));
}

export function getStaticStockOverrides(): Record<number, number> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STOCK_KEY);
    return raw ? (JSON.parse(raw) as Record<number, number>) : {};
  } catch {
    return {};
  }
}

export function placeStaticOrder(input: {
  items: { productId: number; quantity: number; size: string; color: string }[];
  billing: {
    name: string;
    phone: string;
    email: string;
    province: string;
    city: string;
    address: string;
    postalCode: string;
    notes: string;
  };
  shippingMethod: string;
  paymentMethod: string;
  couponCode: string | null;
}): { ok: true; orderNumber: string; orderKey: string; redirect: string } | { ok: false; error: string } {
  const name = input.billing.name.trim();
  const phone = normalizePhone(input.billing.phone);
  const email = input.billing.email.trim();
  const province = input.billing.province.trim();
  const city = input.billing.city.trim();
  const address = input.billing.address.trim();
  const postalCode = toEnDigits(input.billing.postalCode).replace(/\D/g, "");

  if (name.length < 3) return { ok: false, error: "لطفاً نام و نام خانوادگی را به‌درستی وارد کنید." };
  if (!/^09\d{9}$/.test(phone)) return { ok: false, error: "شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود." };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "آدرس ایمیل معتبر نیست." };
  if (!PROVINCES.includes(province)) return { ok: false, error: "لطفاً استان را انتخاب کنید." };
  if (city.length < 2) return { ok: false, error: "لطفاً نام شهر را وارد کنید." };
  if (address.length < 10) return { ok: false, error: "لطفاً آدرس کامل پستی را وارد کنید." };
  if (!/^\d{10}$/.test(postalCode)) return { ok: false, error: "کد پستی باید ۱۰ رقم باشد." };
  if (!SHIPPING_METHODS.some((m) => m.id === input.shippingMethod)) return { ok: false, error: "روش ارسال نامعتبر است." };
  if (input.shippingMethod === "courier" && province !== "تهران")
    return { ok: false, error: "ارسال با پیک موتوری فقط برای استان تهران امکان‌پذیر است." };
  if (!PAYMENT_METHODS.some((m) => m.id === input.paymentMethod)) return { ok: false, error: "روش پرداخت نامعتبر است." };
  if (!input.items.length) return { ok: false, error: "سبد خرید شما خالی است." };

  const overrides = getStaticStockOverrides();
  const byId = new Map(seedProducts.map((p, idx) => [idx + 1, p]));
  const list = loadStaticOrders();
  const nextId = Math.max(8, ...list.map((x) => x.order.id)) + 1;

  const lines: OrderItem[] = [];
  for (let i = 0; i < input.items.length; i++) {
    const it = input.items[i];
    const p = byId.get(it.productId);
    if (!p) return { ok: false, error: "یکی از محصولات سبد خرید یافت نشد." };
    const avail = overrides[it.productId] ?? p.stock;
    if (avail < it.quantity) {
      return { ok: false, error: `موجودی «${p.name}» کافی نیست (${toFaDigits(avail)} عدد موجود).` };
    }
    lines.push({
      id: nextId * 100 + i + 1,
      orderId: nextId,
      productId: it.productId,
      productName: p.name,
      image: p.images[0] ?? "",
      price: effectivePrice({ price: p.price, salePrice: p.salePrice ?? null }),
      quantity: it.quantity,
      size: it.size,
      color: it.color,
    });
  }

  const subtotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);
  let discount = 0;
  let appliedCoupon: string | null = null;
  if (input.couponCode) {
    const cv = validateStaticCoupon(input.couponCode, subtotal);
    if (cv.ok) {
      discount = cv.discount;
      appliedCoupon = cv.coupon.code;
    }
  }
  const shippingCost = calcShipping(input.shippingMethod, subtotal - discount) ?? 0;
  const total = subtotal - discount + shippingCost;
  const status = input.paymentMethod === "online" ? "pending" : input.paymentMethod === "card" ? "on-hold" : "processing";
  const orderKey = `wc_demo_${Math.random().toString(36).slice(2, 12)}`;
  const now = new Date();

  const order: Order = {
    id: nextId,
    orderKey,
    status,
    customerName: name,
    phone,
    email,
    province,
    city,
    address,
    postalCode,
    notes: input.billing.notes.trim(),
    paymentMethod: input.paymentMethod,
    shippingMethod: input.shippingMethod,
    subtotal,
    discount,
    shippingCost,
    total,
    couponCode: appliedCoupon,
    paidAt: status === "processing" && input.paymentMethod === "online" ? now : null,
    createdAt: now,
    updatedAt: now,
  };

  for (const l of lines) {
    if (!l.productId) continue;
    const p = byId.get(l.productId);
    if (!p) continue;
    const current = overrides[l.productId] ?? p.stock;
    overrides[l.productId] = Math.max(0, current - l.quantity);
  }
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STOCK_KEY, JSON.stringify(overrides));
  }
  saveStaticOrders([ { order, items: lines }, ...list ]);

  const num = orderNumber(nextId);
  const query = `?order=${encodeURIComponent(num)}&key=${encodeURIComponent(orderKey)}`;
  const redirect = input.paymentMethod === "online" ? `/payment/${query}` : `/order-received/${query}`;
  return { ok: true, orderNumber: num, orderKey, redirect };
}

export function getStaticOrderByNumber(num: string | null | undefined): StoredOrder | null {
  const id = parseOrderNumber(num);
  if (!id) return null;
  const list = loadStaticOrders();
  return list.find((x) => x.order.id === id) ?? null;
}

export function updateStaticOrderStatus(num: string | null | undefined, newStatus: string): boolean {
  if (!ORDER_STATUSES[newStatus]) return false;
  const id = parseOrderNumber(num);
  if (!id) return false;
  const list = loadStaticOrders();
  const idx = list.findIndex((x) => x.order.id === id);
  if (idx === -1) return false;
  const cur = list[idx];
  list[idx] = {
    ...cur,
    order: {
      ...cur.order,
      status: newStatus,
      updatedAt: new Date(),
      paidAt: newStatus === "processing" && cur.order.paymentMethod === "online" && !cur.order.paidAt ? new Date() : cur.order.paidAt,
    },
  };
  saveStaticOrders(list);
  return true;
}

export function getStaticProductReviews(productId: number): Review[] {
  const base: Review[] = [];
  const count = [3, 2, 0, 1][(productId - 1) % 4];
  const DAY = 86_400_000;
  const now = Date.now();
  for (let k = 0; k < count; k++) {
    const r = reviewPool[((productId - 1) * 3 + k) % reviewPool.length];
    base.push({
      id: productId * 100 + k + 1,
      productId,
      name: r.name,
      email: "",
      rating: r.rating,
      comment: r.comment,
      approved: true,
      createdAt: new Date(now - (k + 1) * 2 * DAY),
    });
  }
  if (typeof window === "undefined") return base;
  try {
    const raw = window.localStorage.getItem(REVIEWS_KEY);
    const all = raw ? (JSON.parse(raw) as Review[]) : [];
    const mine = all
      .filter((r) => r.productId === productId)
      .map((r) => ({ ...r, createdAt: new Date(r.createdAt) }));
    return [...mine, ...base];
  } catch {
    return base;
  }
}

export function addStaticReview(input: { productId: number; name: string; email: string; rating: number; comment: string }): Review {
  const review: Review = {
    id: Date.now(),
    productId: input.productId,
    name: input.name.trim(),
    email: input.email.trim(),
    rating: input.rating,
    comment: input.comment.trim(),
    approved: true,
    createdAt: new Date(),
  };
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(REVIEWS_KEY);
      const all = raw ? (JSON.parse(raw) as Review[]) : [];
      window.localStorage.setItem(REVIEWS_KEY, JSON.stringify([review, ...all]));
    } catch {
      /* ignore */
    }
  }
  return review;
}
