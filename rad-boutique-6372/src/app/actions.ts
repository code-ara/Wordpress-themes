"use server";

import { randomBytes, randomInt } from "node:crypto";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { coupons, orderItems, orders, products, reviews, subscribers } from "@/db/schema";
import type { FreshProduct } from "@/lib/cart";
import { effectivePrice, isValidEmail, isValidMobile, normalizePhone, toEn } from "@/lib/format";
import { allow, TOO_MANY } from "@/lib/rate-limit";
import { ensureSeeded } from "@/lib/seed";
import {
  MAX_QTY_PER_ITEM,
  PAYMENT_METHODS,
  PROVINCES,
  SHIPPING_METHODS,
  shippingCostFor,
} from "@/lib/shop-config";

function str(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function posInt(value: unknown): number | null {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isInteger(n) && n > 0 ? n : null;
}

/* ───────────────────────── Cart helpers ───────────────────────── */

export async function refreshCart(ids: number[]): Promise<FreshProduct[]> {
  await ensureSeeded();
  const clean = Array.isArray(ids) ? [...new Set(ids.map(posInt).filter((n): n is number => n !== null))].slice(0, 60) : [];
  if (clean.length === 0) return [];
  const rows = await db
    .select()
    .from(products)
    .where(and(inArray(products.id, clean), eq(products.isActive, true)));
  return rows.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    image: p.images[0] ?? "",
    price: effectivePrice(p),
    stock: p.stock,
  }));
}

export type CouponResult = { ok: true; code: string; percent: number } | { ok: false; error: string };

export async function validateCoupon(codeInput: string, subtotal: number): Promise<CouponResult> {
  await ensureSeeded();
  const code = toEn(str(codeInput, 30)).toUpperCase();
  if (!code) return { ok: false, error: "کد تخفیف را وارد کنید." };
  if (!(await allow("coupon", 20))) return { ok: false, error: TOO_MANY };
  const [coupon] = await db
    .select()
    .from(coupons)
    .where(and(eq(coupons.code, code), eq(coupons.active, true)))
    .limit(1);
  if (!coupon) return { ok: false, error: "این کد تخفیف معتبر نیست." };
  if (typeof subtotal === "number" && subtotal < coupon.minSubtotal) {
    return { ok: false, error: "مبلغ سبد خرید برای این کد کافی نیست." };
  }
  return { ok: true, code: coupon.code, percent: coupon.percent };
}

/* ───────────────────────── Orders ───────────────────────── */

export type PlaceOrderInput = {
  items: { productId: number; size: string; color: string; qty: number }[];
  couponCode?: string | null;
  customer: {
    name: string;
    phone: string;
    email?: string;
    province: string;
    city: string;
    address: string;
    postalCode: string;
    note?: string;
  };
  shippingMethod: string;
  paymentMethod: string;
};

export type PlaceOrderResult =
  | { ok: true; code: string; token: string }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

class OrderError extends Error {}

async function newOrderCode(): Promise<string> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = `RD${randomInt(10_000_000, 100_000_000)}`;
    const [existing] = await db.select({ id: orders.id }).from(orders).where(eq(orders.code, code)).limit(1);
    if (!existing) return code;
  }
  return `RD${Date.now()}`;
}

export async function placeOrder(input: PlaceOrderInput): Promise<PlaceOrderResult> {
  await ensureSeeded();

  const c = (input?.customer ?? {}) as Partial<PlaceOrderInput["customer"]>;
  const name = str(c.name, 80);
  const phone = normalizePhone(str(c.phone, 20));
  const email = str(c.email, 120).toLowerCase();
  const province = str(c.province, 40);
  const city = str(c.city, 60);
  const address = str(c.address, 400);
  const postalCode = toEn(str(c.postalCode, 20)).replace(/\D/g, "");
  const note = str(c.note, 500);
  const shippingMethod = str(input?.shippingMethod, 20);
  const paymentMethod = str(input?.paymentMethod, 20);

  const fieldErrors: Record<string, string> = {};
  if (name.length < 3) fieldErrors.name = "نام و نام خانوادگی را کامل بنویسید.";
  if (!isValidMobile(phone)) fieldErrors.phone = "شمارهٔ موبایل باید ۱۱ رقم باشد و با ۰۹ شروع شود.";
  if (email && !isValidEmail(email)) fieldErrors.email = "نشانی ایمیل درست نیست.";
  if (!(PROVINCES as readonly string[]).includes(province)) fieldErrors.province = "استان را انتخاب کنید.";
  if (city.length < 2) fieldErrors.city = "نام شهر را بنویسید.";
  if (address.length < 10) fieldErrors.address = "نشانی را کامل‌تر بنویسید (خیابان، کوچه، پلاک، واحد).";
  if (!/^\d{10}$/.test(postalCode)) fieldErrors.postalCode = "کد پستی باید ۱۰ رقم باشد.";

  const shipping = SHIPPING_METHODS.find((m) => m.id === shippingMethod);
  if (!shipping) fieldErrors.shippingMethod = "روش ارسال را انتخاب کنید.";
  else if (shipping.tehranOnly && province !== "تهران") {
    fieldErrors.shippingMethod = "ارسال با پیک فقط برای استان تهران ممکن است.";
  }
  if (!PAYMENT_METHODS.some((m) => m.id === paymentMethod)) fieldErrors.paymentMethod = "روش پرداخت را انتخاب کنید.";

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, error: "چند مورد در فرم نیاز به اصلاح دارد.", fieldErrors };
  }

  const rawItems = Array.isArray(input?.items) ? input.items.slice(0, 60) : [];
  const lines = rawItems
    .map((i) => ({
      productId: posInt(i?.productId),
      qty: posInt(i?.qty),
      size: str(i?.size, 20),
      color: str(i?.color, 40),
    }))
    .filter((i): i is { productId: number; qty: number; size: string; color: string } => !!i.productId && !!i.qty);

  if (lines.length === 0) return { ok: false, error: "سبد خرید شما خالی است." };
  if (!(await allow("order", 8))) return { ok: false, error: TOO_MANY };
  if (lines.some((l) => l.qty > MAX_QTY_PER_ITEM)) {
    return { ok: false, error: `از هر کالا حداکثر ${MAX_QTY_PER_ITEM} عدد می‌توانید سفارش دهید.` };
  }

  const code = await newOrderCode();
  const token = randomBytes(16).toString("hex");
  const couponCode = toEn(str(input?.couponCode, 30)).toUpperCase();

  try {
    await db.transaction(async (tx) => {
      const ids = [...new Set(lines.map((l) => l.productId))];
      const rows = await tx
        .select()
        .from(products)
        .where(and(inArray(products.id, ids), eq(products.isActive, true)))
        .for("update");
      const byId = new Map(rows.map((p) => [p.id, p]));

      const qtyByProduct = new Map<number, number>();
      let subtotal = 0;
      const itemValues: (typeof orderItems.$inferInsert)[] = [];

      for (const line of lines) {
        const product = byId.get(line.productId);
        if (!product) throw new OrderError("یکی از کالاهای سبد دیگر فروخته نمی‌شود. سبد خرید را بازبینی کنید.");
        if (product.sizes.length > 0 && !product.sizes.includes(line.size)) {
          throw new OrderError(`سایز انتخابی برای «${product.name}» موجود نیست.`);
        }
        if (product.colors.length > 0 && !product.colors.some((col) => col.name === line.color)) {
          throw new OrderError(`رنگ انتخابی برای «${product.name}» موجود نیست.`);
        }
        const total = (qtyByProduct.get(product.id) ?? 0) + line.qty;
        if (total > product.stock) {
          throw new OrderError(
            product.stock > 0
              ? `از «${product.name}» فقط ${product.stock} عدد در انبار مانده است.`
              : `«${product.name}» تمام شده است. آن را از سبد حذف کنید.`,
          );
        }
        qtyByProduct.set(product.id, total);
        const unitPrice = effectivePrice(product);
        subtotal += unitPrice * line.qty;
        itemValues.push({
          orderId: 0,
          productId: product.id,
          name: product.name,
          image: product.images[0] ?? "",
          size: product.sizes.length > 0 ? line.size : "",
          color: product.colors.length > 0 ? line.color : "",
          unitPrice,
          qty: line.qty,
        });
      }

      let discount = 0;
      let appliedCoupon: string | null = null;
      if (couponCode) {
        const [coupon] = await tx
          .select()
          .from(coupons)
          .where(and(eq(coupons.code, couponCode), eq(coupons.active, true)))
          .limit(1);
        if (coupon && subtotal >= coupon.minSubtotal) {
          discount = Math.floor((subtotal * coupon.percent) / 100);
          appliedCoupon = coupon.code;
        }
      }

      const shippingCost = shippingCostFor(shippingMethod, subtotal - discount);
      const total = subtotal - discount + shippingCost;

      const [order] = await tx
        .insert(orders)
        .values({
          code,
          accessToken: token,
          customerName: name,
          phone,
          email: email || null,
          province,
          city,
          address,
          postalCode,
          note: note || null,
          shippingMethod,
          shippingCost,
          paymentMethod,
          subtotal,
          discount,
          couponCode: appliedCoupon,
          total,
          status: "pending",
        })
        .returning({ id: orders.id });

      await tx.insert(orderItems).values(itemValues.map((v) => ({ ...v, orderId: order.id })));

      for (const [productId, qty] of qtyByProduct) {
        await tx
          .update(products)
          .set({
            stock: sql`${products.stock} - ${qty}`,
            soldCount: sql`${products.soldCount} + ${qty}`,
          })
          .where(eq(products.id, productId));
      }
    });
  } catch (error) {
    if (error instanceof OrderError) return { ok: false, error: error.message };
    console.error("placeOrder failed", error);
    return { ok: false, error: "ثبت سفارش انجام نشد. چند لحظهٔ دیگر دوباره تلاش کنید." };
  }

  return { ok: true, code, token };
}

export type TrackResult = { ok: true; url: string } | { ok: false; error: string };

export async function findOrder(codeInput: string, phoneInput: string): Promise<TrackResult> {
  await ensureSeeded();
  if (!(await allow("track", 15))) return { ok: false, error: TOO_MANY };
  const code = toEn(str(codeInput, 30)).toUpperCase().replace(/\s+/g, "");
  const phone = normalizePhone(str(phoneInput, 20));
  if (!code || !isValidMobile(phone)) {
    return { ok: false, error: "کد سفارش و شمارهٔ موبایلِ ثبت‌شده در سفارش را وارد کنید." };
  }
  const [order] = await db
    .select({ code: orders.code, token: orders.accessToken })
    .from(orders)
    .where(and(eq(orders.code, code), eq(orders.phone, phone)))
    .limit(1);
  if (!order) return { ok: false, error: "سفارشی با این کد و شمارهٔ موبایل پیدا نشد." };
  return { ok: true, url: `/order/${order.code}?k=${order.token}` };
}

/* ───────────────────────── Reviews & newsletter ───────────────────────── */

export type SimpleResult = { ok: true; message: string } | { ok: false; error: string };

export async function submitReview(input: {
  productId: number;
  author: string;
  rating: number;
  body: string;
}): Promise<SimpleResult> {
  await ensureSeeded();
  const productId = posInt(input?.productId);
  const author = str(input?.author, 60);
  const rating = posInt(input?.rating);
  const body = str(input?.body, 1000);

  if (!productId) return { ok: false, error: "محصول پیدا نشد." };
  if (author.length < 2) return { ok: false, error: "نام خود را بنویسید." };
  if (!rating || rating > 5) return { ok: false, error: "امتیاز خود را از ۱ تا ۵ انتخاب کنید." };
  if (body.length < 10) return { ok: false, error: "دیدگاه باید دست‌کم ۱۰ حرف باشد." };
  if (!(await allow("review", 5))) return { ok: false, error: TOO_MANY };

  const [product] = await db
    .select({ id: products.id })
    .from(products)
    .where(and(eq(products.id, productId), eq(products.isActive, true)))
    .limit(1);
  if (!product) return { ok: false, error: "محصول پیدا نشد." };

  await db.insert(reviews).values({ productId, author, rating, body, approved: false });
  return { ok: true, message: "دیدگاه شما ثبت شد و بعد از تأیید نمایش داده می‌شود." };
}

export async function subscribeNewsletter(emailInput: string): Promise<SimpleResult> {
  await ensureSeeded();
  const email = str(emailInput, 120).toLowerCase();
  if (!isValidEmail(email)) return { ok: false, error: "نشانی ایمیل درست نیست." };
  if (!(await allow("newsletter", 5))) return { ok: false, error: TOO_MANY };
  await db.insert(subscribers).values({ email }).onConflictDoNothing();
  return { ok: true, message: "ایمیل شما ثبت شد. کلکسیون‌های تازه را زودتر خبر می‌دهیم." };
}
