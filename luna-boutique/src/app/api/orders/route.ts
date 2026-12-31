import { randomUUID } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { cartItems, orders, products } from "@/db/schema";
import { getSession } from "@/lib/store";
import { FREE_SHIPPING_AT, SHIPPING_FEE, type OrderItem } from "@/lib/types";
import { normalizeDigits } from "@/lib/utils";

export const dynamic = "force-dynamic";
class CheckoutError extends Error {}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const phone = typeof body.phone === "string" ? normalizeDigits(body.phone).replace(/[\s-]/g, "") : "";
    const city = typeof body.city === "string" ? body.city.trim() : "";
    const address = typeof body.address === "string" ? body.address.trim() : "";
    const postalCode = typeof body.postalCode === "string" ? normalizeDigits(body.postalCode).replace(/[\s-]/g, "") : "";
    if (name.length < 3 || name.length > 80 || !/^09\d{9}$/.test(phone) || city.length < 2 || city.length > 80 || address.length < 10 || address.length > 500 || !/^\d{10}$/.test(postalCode)) {
      return Response.json({ error: "لطفاً نام، شماره موبایل ۱۱ رقمی، شهر، نشانی کامل و کد پستی ۱۰ رقمی را وارد کن." }, { status: 400 });
    }
    const session = await getSession();
    const receipt = await db.transaction(async (tx) => {
      const lines = await tx.select({ id: cartItems.id, quantity: cartItems.quantity, size: cartItems.size, color: cartItems.color, product: products })
        .from(cartItems).innerJoin(products, eq(cartItems.productId, products.id))
        .where(eq(cartItems.sessionId, session)).orderBy(cartItems.id).for("update");
      if (!lines.length) throw new CheckoutError("سبد خریدت خالی است. اول یک لباس دوست‌داشتنی انتخاب کن.");
      const quantities = new Map<string, number>();
      for (const line of lines) quantities.set(line.product.id, (quantities.get(line.product.id) || 0) + line.quantity);
      for (const [productId, quantity] of quantities) {
        const product = lines.find((line) => line.product.id === productId)!.product;
        if (!product.active || product.stock < quantity) throw new CheckoutError(`موجودی «${product.name}» کافی نیست. تعداد را در سبد اصلاح کن.`);
        await tx.update(products).set({ stock: sql`${products.stock} - ${quantity}` }).where(eq(products.id, productId));
      }
      const items: OrderItem[] = lines.map((line) => ({ productId: line.product.id, name: line.product.name, image: line.product.image, price: line.product.price, quantity: line.quantity, size: line.size, color: line.product.colors.find((color) => color.hex === line.color)?.name || line.color }));
      const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const shipping = subtotal >= FREE_SHIPPING_AT ? 0 : SHIPPING_FEE;
      const code = `LN-${randomUUID().replaceAll("-", "").slice(0, 10).toUpperCase()}`;
      const [order] = await tx.insert(orders).values({ code, customerName: name, phone, city, address, postalCode, items, subtotal, shipping, total: subtotal + shipping }).returning();
      await tx.delete(cartItems).where(eq(cartItems.sessionId, session));
      return { code: order.code, total: order.total, status: order.status, createdAt: order.createdAt.toISOString(), items };
    });
    return Response.json({ order: receipt }, { status: 201 });
  } catch (error) {
    if (error instanceof CheckoutError) return Response.json({ error: error.message }, { status: 409 });
    if (error instanceof SyntaxError) return Response.json({ error: "اطلاعات سفارش معتبر نیست." }, { status: 400 });
    console.error("Checkout failed", error);
    return Response.json({ error: "ثبت سفارش انجام نشد. سبد خریدت محفوظ است؛ دوباره تلاش کن." }, { status: 500 });
  }
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const code = (params.get("code") || "").trim().toUpperCase();
  const phone = normalizeDigits(params.get("phone") || "").replace(/[\s-]/g, "");
  if (!/^LN-[A-F0-9]{10}$/.test(code) || !/^09\d{9}$/.test(phone)) {
    return Response.json({ error: "کد سفارش و شماره موبایل ثبت‌شده را درست وارد کن." }, { status: 400 });
  }
  try {
    const [order] = await db.select().from(orders).where(and(eq(orders.code, code), eq(orders.phone, phone)));
    if (!order) return Response.json({ error: "سفارشی با این اطلاعات پیدا نشد. کد سفارش و شماره موبایل را بررسی کن." }, { status: 404 });
    return Response.json({ order: { code: order.code, total: order.total, status: order.status, createdAt: order.createdAt.toISOString(), items: order.items } });
  } catch {
    return Response.json({ error: "پیگیری سفارش در حال حاضر ممکن نیست. لطفاً دوباره تلاش کن." }, { status: 500 });
  }
}
