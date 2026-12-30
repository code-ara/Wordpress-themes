import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { coupons, orderItems, orders, products } from "@/db/schema";
import { STORE } from "@/lib/config";

export const dynamic = "force-dynamic";

type IncomingItem = { id: number; quantity: number };

type Payload = {
  customerName?: string;
  phone?: string;
  email?: string;
  province?: string;
  city?: string;
  address?: string;
  postalCode?: string;
  note?: string;
  shippingMethod?: string;
  paymentMethod?: string;
  couponCode?: string;
  items?: IncomingItem[];
};

function generateCode() {
  const random = Math.floor(Math.random() * 900000) + 100000;
  return `WP-${random}`;
}

export async function POST(request: Request) {
  let payload: Payload;
  try {
    payload = (await request.json()) as Payload;
  } catch {
    return Response.json({ ok: false, error: "درخواست نامعتبر است." }, { status: 400 });
  }

  const customerName = (payload.customerName ?? "").trim();
  const phone = (payload.phone ?? "").trim();
  const address = (payload.address ?? "").trim();
  const city = (payload.city ?? "").trim();

  if (customerName.length < 3) {
    return Response.json({ ok: false, error: "نام گیرنده را کامل وارد کنید." }, { status: 400 });
  }
  if (!/^09\d{9}$/.test(phone)) {
    return Response.json({ ok: false, error: "شماره موبایل معتبر نیست (مثال: 09121234567)." }, { status: 400 });
  }
  if (address.length < 10 || city.length < 2) {
    return Response.json({ ok: false, error: "نشانی و شهر را کامل وارد کنید." }, { status: 400 });
  }

  const rawItems = Array.isArray(payload.items) ? payload.items : [];
  const items = rawItems
    .map((item) => ({ id: Number(item?.id), quantity: Math.floor(Number(item?.quantity)) }))
    .filter((item) => Number.isInteger(item.id) && item.quantity > 0);

  if (items.length === 0) {
    return Response.json({ ok: false, error: "سبد خرید خالی است." }, { status: 400 });
  }

  const shippingMethod = ["express", "standard", "pickup"].includes(payload.shippingMethod ?? "")
    ? (payload.shippingMethod as "express" | "standard" | "pickup")
    : "express";
  const paymentMethod = ["online", "cod", "bank"].includes(payload.paymentMethod ?? "")
    ? (payload.paymentMethod as "online" | "cod" | "bank")
    : "online";

  try {
    const result = await db.transaction(async (tx) => {
      const rows = await tx
        .select()
        .from(products)
        .where(inArray(products.id, items.map((item) => item.id)));

      const productMap = new Map(rows.map((row) => [row.id, row]));

      const lineItems = items.map((item) => {
        const product = productMap.get(item.id);
        if (!product || !product.isActive) throw new Error("یکی از محصولات سبد خرید یافت نشد.");
        if (product.stock < item.quantity) {
          throw new Error(`موجودی «${product.name}» کافی نیست (موجود: ${product.stock} عدد).`);
        }
        return {
          productId: product.id,
          name: product.name,
          brand: product.brand,
          imageUrl: product.imageUrl,
          price: product.salePrice ?? product.price,
          quantity: item.quantity,
        };
      });

      const subtotal = lineItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

      let discount = 0;
      let couponCode = "";
      const code = (payload.couponCode ?? "").trim().toUpperCase();
      if (code) {
        const couponRows = await tx
          .select()
          .from(coupons)
          .where(and(eq(coupons.code, code), eq(coupons.isActive, true)))
          .limit(1);
        const coupon = couponRows[0];
        if (coupon && subtotal >= coupon.minTotal) {
          discount = Math.round((subtotal * coupon.percent) / 100);
          couponCode = coupon.code;
        }
      }

      const shippingCost =
        shippingMethod === "pickup" || subtotal >= STORE.freeShippingThreshold
          ? 0
          : STORE.shippingCosts[shippingMethod];

      const total = Math.max(0, subtotal - discount) + shippingCost;

      let order = null;
      for (let attempt = 0; attempt < 5 && !order; attempt += 1) {
        const inserted = await tx
          .insert(orders)
          .values({
            code: generateCode(),
            customerName,
            phone,
            email: (payload.email ?? "").trim(),
            province: (payload.province ?? "").trim(),
            city,
            address,
            postalCode: (payload.postalCode ?? "").trim(),
            note: (payload.note ?? "").trim(),
            paymentMethod,
            shippingMethod,
            couponCode,
            subtotal,
            discount,
            shippingCost,
            total,
            status: "pending",
          })
          .onConflictDoNothing()
          .returning();
        order = inserted[0] ?? null;
      }

      if (!order) throw new Error("ثبت سفارش ناموفق بود. لطفاً دوباره تلاش کنید.");

      await tx.insert(orderItems).values(
        lineItems.map((item) => ({
          orderId: order.id,
          productId: item.productId,
          name: item.name,
          brand: item.brand,
          imageUrl: item.imageUrl,
          price: item.price,
          quantity: item.quantity,
        })),
      );

      for (const item of lineItems) {
        await tx
          .update(products)
          .set({ stock: sql`greatest(${products.stock} - ${item.quantity}, 0)` })
          .where(eq(products.id, item.productId));
      }

      return order;
    });

    return Response.json({ ok: true, code: result.code, total: result.total });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "خطای غیرمنتظره در ثبت سفارش رخ داد.";
    return Response.json({ ok: false, error: message }, { status: 400 });
  }
}
