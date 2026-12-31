import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { cartItems, products } from "@/db/schema";
import { getCart, getCatalog, getSession } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await getCatalog();
    const session = await getSession();
    return Response.json({ items: await getCart(session) });
  } catch (error) {
    console.error("Cart read failed", error);
    return Response.json({ error: "سبد خرید بارگذاری نشد. لطفاً دوباره تلاش کن." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (typeof body.productId !== "string" || typeof body.size !== "string" || typeof body.color !== "string" || !Number.isInteger(body.quantity) || body.quantity < 1 || body.quantity > 10) {
      return Response.json({ error: "رنگ، سایز و تعداد محصول را درست انتخاب کن." }, { status: 400 });
    }
    const [product] = await db.select().from(products).where(and(eq(products.id, body.productId), eq(products.active, true)));
    if (!product || !product.sizes.includes(body.size) || !product.colors.some((color) => color.hex === body.color)) {
      return Response.json({ error: "این ترکیب رنگ و سایز موجود نیست." }, { status: 400 });
    }
    if (product.stock < body.quantity) return Response.json({ error: "موجودی این محصول کافی نیست." }, { status: 409 });
    const session = await getSession();
    await db.insert(cartItems).values({ sessionId: session, productId: product.id, size: body.size, color: body.color, quantity: body.quantity })
      .onConflictDoUpdate({
        target: [cartItems.sessionId, cartItems.productId, cartItems.size, cartItems.color],
        set: { quantity: sql`least(10, ${product.stock}, ${cartItems.quantity} + ${body.quantity})` },
      });
    return Response.json({ items: await getCart(session) });
  } catch (error) {
    console.error("Cart add failed", error);
    return Response.json({ error: "افزودن به سبد انجام نشد. لطفاً دوباره تلاش کن." }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    if (!Number.isInteger(body.id) || !Number.isInteger(body.quantity) || body.quantity < 0 || body.quantity > 10) {
      return Response.json({ error: "تعداد انتخاب‌شده معتبر نیست." }, { status: 400 });
    }
    const session = await getSession();
    const match = and(eq(cartItems.id, body.id), eq(cartItems.sessionId, session));
    if (body.quantity === 0) await db.delete(cartItems).where(match);
    else {
      const [line] = await db.select({ stock: products.stock }).from(cartItems).innerJoin(products, eq(cartItems.productId, products.id)).where(match);
      if (!line) return Response.json({ error: "محصول در سبد خرید پیدا نشد." }, { status: 404 });
      if (line.stock < body.quantity) return Response.json({ error: "موجودی این محصول کافی نیست." }, { status: 409 });
      await db.update(cartItems).set({ quantity: body.quantity }).where(match);
    }
    return Response.json({ items: await getCart(session) });
  } catch {
    return Response.json({ error: "تغییر سبد خرید انجام نشد." }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  try {
    const body = await request.json();
    if (!Number.isInteger(body.id)) return Response.json({ error: "محصول معتبر نیست." }, { status: 400 });
    const session = await getSession();
    await db.delete(cartItems).where(and(eq(cartItems.id, body.id), eq(cartItems.sessionId, session)));
    return Response.json({ items: await getCart(session) });
  } catch {
    return Response.json({ error: "حذف محصول انجام نشد." }, { status: 400 });
  }
}
