import { randomBytes } from "crypto";
import { and, asc, eq, gte, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { coupons, orderItems, orders, products, type Order, type OrderItem } from "@/db/schema";
import {
  calcDiscount,
  calcShipping,
  INACTIVE_STATUSES,
  ORDER_STATUSES,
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

export class OrderError extends Error {}

type Result<T> = ({ ok: true } & T) | { ok: false; error: string };

const fail = (error: string): { ok: false; error: string } => ({ ok: false, error });

function str(value: unknown, max = 500): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function findCoupon(code: string): Promise<CouponInfo | null> {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return null;
  const [c] = await db
    .select()
    .from(coupons)
    .where(and(eq(coupons.code, normalized), eq(coupons.active, true)))
    .limit(1);
  if (!c) return null;
  return { code: c.code, type: c.type === "fixed" ? "fixed" : "percent", amount: c.amount, minTotal: c.minTotal };
}

export async function createOrder(
  input: unknown,
): Promise<Result<{ orderNumber: string; orderKey: string; paymentMethod: string }>> {
  if (!input || typeof input !== "object") return fail("اطلاعات ارسالی نامعتبر است.");
  const body = input as Record<string, unknown>;
  const billing = (body.billing && typeof body.billing === "object" ? body.billing : {}) as Record<string, unknown>;

  const name = str(billing.name, 120);
  const phone = normalizePhone(str(billing.phone, 30));
  const email = str(billing.email, 200);
  const province = str(billing.province, 60);
  const city = str(billing.city, 80);
  const address = str(billing.address, 500);
  const postalCode = toEnDigits(str(billing.postalCode, 30)).replace(/\D/g, "");
  const notes = str(billing.notes, 1000);
  const shippingMethod = str(body.shippingMethod, 20);
  const paymentMethod = str(body.paymentMethod, 20);
  const couponCode = str(body.couponCode, 40);

  if (name.length < 3) return fail("لطفاً نام و نام خانوادگی را به‌درستی وارد کنید.");
  if (!/^09\d{9}$/.test(phone)) return fail("شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("آدرس ایمیل معتبر نیست.");
  if (!PROVINCES.includes(province)) return fail("لطفاً استان را انتخاب کنید.");
  if (city.length < 2) return fail("لطفاً نام شهر را وارد کنید.");
  if (address.length < 10) return fail("لطفاً آدرس کامل پستی را وارد کنید.");
  if (!/^\d{10}$/.test(postalCode)) return fail("کد پستی باید ۱۰ رقم باشد.");
  if (!SHIPPING_METHODS.some((m) => m.id === shippingMethod)) return fail("روش ارسال نامعتبر است.");
  if (shippingMethod === "courier" && province !== "تهران")
    return fail("ارسال با پیک موتوری فقط برای استان تهران امکان‌پذیر است.");
  if (!PAYMENT_METHODS.some((m) => m.id === paymentMethod)) return fail("روش پرداخت نامعتبر است.");

  const rawItems = Array.isArray(body.items) ? (body.items as Record<string, unknown>[]) : [];
  if (!rawItems.length) return fail("سبد خرید شما خالی است.");
  const items = rawItems.slice(0, 50).map((it) => ({
    productId: Number(it?.productId),
    quantity: Math.floor(Number(it?.quantity)),
    size: str(it?.size, 20),
    color: str(it?.color, 40),
  }));
  if (
    items.some(
      (it) =>
        !Number.isInteger(it.productId) ||
        it.productId <= 0 ||
        !Number.isFinite(it.quantity) ||
        it.quantity < 1 ||
        it.quantity > 99,
    )
  ) {
    return fail("اقلام سبد خرید نامعتبر است.");
  }

  const ids = [...new Set(items.map((i) => i.productId))];
  const rows = await db
    .select()
    .from(products)
    .where(and(inArray(products.id, ids), eq(products.status, "publish")));
  const map = new Map(rows.map((p) => [p.id, p]));
  const totals = new Map<number, number>();
  const lines: { productId: number; name: string; image: string; price: number; quantity: number; size: string; color: string }[] = [];

  for (const it of items) {
    const p = map.get(it.productId);
    if (!p) return fail("یکی از محصولات سبد خرید دیگر در دسترس نیست. لطفاً سبد خرید خود را بررسی کنید.");
    if (p.sizes.length && !p.sizes.includes(it.size)) return fail(`سایز انتخاب‌شده برای «${p.name}» نامعتبر است.`);
    if (p.colors.length && !p.colors.some((c) => c.name === it.color))
      return fail(`رنگ انتخاب‌شده برای «${p.name}» نامعتبر است.`);
    totals.set(p.id, (totals.get(p.id) ?? 0) + it.quantity);
    lines.push({
      productId: p.id,
      name: p.name,
      image: p.images[0] ?? "",
      price: effectivePrice(p),
      quantity: it.quantity,
      size: p.sizes.length ? it.size : "",
      color: p.colors.length ? it.color : "",
    });
  }

  for (const [id, qty] of totals) {
    const p = map.get(id);
    if (!p) continue;
    if (p.stock < qty) {
      return fail(
        p.stock > 0
          ? `از «${p.name}» تنها ${toFaDigits(p.stock)} عدد در انبار موجود است.`
          : `متأسفانه «${p.name}» ناموجود شده است.`,
      );
    }
  }

  const subtotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);
  let coupon: CouponInfo | null = null;
  if (couponCode) {
    coupon = await findCoupon(couponCode);
    if (!coupon) return fail("کد تخفیف نامعتبر یا منقضی شده است.");
    if (subtotal < coupon.minTotal)
      return fail(`حداقل مبلغ سفارش برای این کد تخفیف ${formatPrice(coupon.minTotal)} است.`);
  }
  const discount = calcDiscount(coupon, subtotal);
  const shippingCost = calcShipping(shippingMethod, subtotal - discount) ?? 0;
  const total = subtotal - discount + shippingCost;
  const status = paymentMethod === "online" ? "pending" : paymentMethod === "card" ? "on-hold" : "processing";
  const orderKey = `wc_order_${randomBytes(8).toString("hex")}`;

  try {
    const id = await db.transaction(async (tx) => {
      for (const [pid, qty] of totals) {
        const updated = await tx
          .update(products)
          .set({ stock: sql`${products.stock} - ${qty}`, salesCount: sql`${products.salesCount} + ${qty}` })
          .where(and(eq(products.id, pid), gte(products.stock, qty)))
          .returning({ id: products.id });
        if (!updated.length) throw new OrderError(`موجودی «${map.get(pid)?.name ?? "محصول"}» کافی نیست.`);
      }
      const [order] = await tx
        .insert(orders)
        .values({
          orderKey,
          status,
          customerName: name,
          phone,
          email,
          province,
          city,
          address,
          postalCode,
          notes,
          paymentMethod,
          shippingMethod,
          subtotal,
          discount,
          shippingCost,
          total,
          couponCode: coupon?.code ?? null,
        })
        .returning({ id: orders.id });
      await tx.insert(orderItems).values(
        lines.map((l) => ({
          orderId: order.id,
          productId: l.productId,
          productName: l.name,
          image: l.image,
          price: l.price,
          quantity: l.quantity,
          size: l.size,
          color: l.color,
        })),
      );
      if (coupon) {
        await tx
          .update(coupons)
          .set({ usageCount: sql`${coupons.usageCount} + 1` })
          .where(eq(coupons.code, coupon.code));
      }
      return order.id;
    });
    return { ok: true, orderNumber: orderNumber(id), orderKey, paymentMethod };
  } catch (error) {
    if (error instanceof OrderError) return fail(error.message);
    throw error;
  }
}

export async function getOrderWithItems(
  id: number,
): Promise<{ order: Order; items: OrderItem[] } | null> {
  const [order] = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  if (!order) return null;
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, id)).orderBy(asc(orderItems.id));
  return { order, items };
}

export async function getOrderByNumber(num: string | null | undefined) {
  const id = parseOrderNumber(num);
  if (!id) return null;
  return getOrderWithItems(id);
}

/**
 * Changes the status of an order and keeps the inventory in sync
 * (releases stock when an order is cancelled/failed, re-reserves it when re-activated).
 */
export async function changeOrderStatus(orderId: number, newStatus: string): Promise<Result<object>> {
  if (!ORDER_STATUSES[newStatus]) return fail("وضعیت نامعتبر است.");
  try {
    await db.transaction(async (tx) => {
      const [order] = await tx.select().from(orders).where(eq(orders.id, orderId)).for("update");
      if (!order) throw new OrderError("سفارش یافت نشد.");
      if (order.status === newStatus) return;
      const wasInactive = INACTIVE_STATUSES.includes(order.status);
      const willBeInactive = INACTIVE_STATUSES.includes(newStatus);
      const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, orderId));

      if (!wasInactive && willBeInactive) {
        for (const it of items) {
          if (!it.productId) continue;
          await tx
            .update(products)
            .set({
              stock: sql`${products.stock} + ${it.quantity}`,
              salesCount: sql`greatest(${products.salesCount} - ${it.quantity}, 0)`,
            })
            .where(eq(products.id, it.productId));
        }
      } else if (wasInactive && !willBeInactive) {
        for (const it of items) {
          if (!it.productId) continue;
          const updated = await tx
            .update(products)
            .set({
              stock: sql`${products.stock} - ${it.quantity}`,
              salesCount: sql`${products.salesCount} + ${it.quantity}`,
            })
            .where(and(eq(products.id, it.productId), gte(products.stock, it.quantity)))
            .returning({ id: products.id });
          if (!updated.length) {
            throw new OrderError(`موجودی «${it.productName}» برای فعال‌سازی مجدد این سفارش کافی نیست.`);
          }
        }
      }

      await tx
        .update(orders)
        .set({
          status: newStatus,
          updatedAt: new Date(),
          ...(newStatus === "processing" && order.paymentMethod === "online" && !order.paidAt
            ? { paidAt: new Date() }
            : {}),
        })
        .where(eq(orders.id, orderId));
    });
    return { ok: true };
  } catch (error) {
    if (error instanceof OrderError) return fail(error.message);
    throw error;
  }
}
