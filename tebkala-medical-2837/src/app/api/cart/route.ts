import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { cartItems, products } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { cartCookieOptions, getOrCreateCartSession } from "@/lib/session";
import { and, asc, eq } from "drizzle-orm";
import { z } from "zod";

export const dynamic = "force-dynamic";

async function loadCart(sessionId: string) {
  const rows = await db
    .select({
      id: cartItems.id,
      productId: cartItems.productId,
      quantity: cartItems.quantity,
      title: products.title,
      slug: products.slug,
      sku: products.sku,
      brand: products.brand,
      price: products.price,
      salePrice: products.salePrice,
      stock: products.stock,
      imageUrl: products.imageUrl,
      warranty: products.warranty,
    })
    .from(cartItems)
    .innerJoin(products, eq(cartItems.productId, products.id))
    .where(eq(cartItems.sessionId, sessionId))
    .orderBy(asc(cartItems.createdAt));

  const subtotal = rows.reduce(
    (sum, item) => sum + (item.salePrice ?? item.price) * item.quantity,
    0
  );
  const originalTotal = rows.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const totalCount = rows.reduce((sum, item) => sum + item.quantity, 0);

  return {
    items: rows,
    subtotal,
    savings: Math.max(0, originalTotal - subtotal),
    totalCount,
  };
}

function attachCookie(res: NextResponse, sessionId: string, isNew: boolean) {
  if (isNew) {
    res.cookies.set({
      ...cartCookieOptions(),
      value: sessionId,
    });
  }
  return res;
}

export async function GET() {
  try {
    await ensureSeeded();
    const { sessionId, isNew } = await getOrCreateCartSession();
    const cart = await loadCart(sessionId);
    return attachCookie(NextResponse.json(cart), sessionId, isNew);
  } catch (err) {
    console.error("GET /api/cart error:", err);
    return NextResponse.json(
      { error: "خطا در بارگذاری سبد خرید" },
      { status: 500 }
    );
  }
}

const addCartSchema = z.object({
  productId: z.coerce.number().int().positive(),
  quantity: z.coerce.number().int().min(1).max(50).default(1),
});

export async function POST(request: NextRequest) {
  try {
    await ensureSeeded();
    const { sessionId, isNew } = await getOrCreateCartSession();
    const body = await request.json();
    const parsed = addCartSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "اطلاعات کالا نامعتبر است" },
        { status: 400 }
      );
    }

    const { productId, quantity } = parsed.data;

    const [product] = await db
      .select()
      .from(products)
      .where(eq(products.id, productId))
      .limit(1);

    if (!product) {
      return NextResponse.json({ error: "محصول یافت نشد" }, { status: 404 });
    }

    if (product.stock <= 0) {
      return NextResponse.json(
        { error: "این کالا در حال حاضر ناموجود است" },
        { status: 400 }
      );
    }

    const [existing] = await db
      .select()
      .from(cartItems)
      .where(
        and(
          eq(cartItems.sessionId, sessionId),
          eq(cartItems.productId, productId)
        )
      )
      .limit(1);

    if (existing) {
      const nextQty = Math.min(product.stock, existing.quantity + quantity);
      await db
        .update(cartItems)
        .set({ quantity: nextQty, updatedAt: new Date() })
        .where(eq(cartItems.id, existing.id));
    } else {
      const initialQty = Math.min(product.stock, quantity);
      await db.insert(cartItems).values({
        sessionId,
        productId,
        quantity: initialQty,
      });
    }

    const cart = await loadCart(sessionId);
    return attachCookie(NextResponse.json(cart), sessionId, isNew);
  } catch (err) {
    console.error("POST /api/cart error:", err);
    return NextResponse.json(
      { error: "خطا در افزودن به سبد خرید" },
      { status: 500 }
    );
  }
}

const patchCartSchema = z.object({
  productId: z.coerce.number().int().positive(),
  quantity: z.coerce.number().int().min(0).max(50),
});

export async function PATCH(request: NextRequest) {
  try {
    await ensureSeeded();
    const { sessionId, isNew } = await getOrCreateCartSession();
    const body = await request.json();
    const parsed = patchCartSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "مقدار نامعتبر است" }, { status: 400 });
    }

    const { productId, quantity } = parsed.data;

    if (quantity <= 0) {
      await db
        .delete(cartItems)
        .where(
          and(
            eq(cartItems.sessionId, sessionId),
            eq(cartItems.productId, productId)
          )
        );
    } else {
      const [product] = await db
        .select({ stock: products.stock })
        .from(products)
        .where(eq(products.id, productId))
        .limit(1);

      const maxQty = product ? Math.min(product.stock, quantity) : quantity;

      await db
        .update(cartItems)
        .set({ quantity: maxQty, updatedAt: new Date() })
        .where(
          and(
            eq(cartItems.sessionId, sessionId),
            eq(cartItems.productId, productId)
          )
        );
    }

    const cart = await loadCart(sessionId);
    return attachCookie(NextResponse.json(cart), sessionId, isNew);
  } catch (err) {
    console.error("PATCH /api/cart error:", err);
    return NextResponse.json(
      { error: "خطا در به‌روزرسانی سبد خرید" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await ensureSeeded();
    const { sessionId, isNew } = await getOrCreateCartSession();
    const { searchParams } = new URL(request.url);
    const productIdParam = searchParams.get("productId");

    if (productIdParam) {
      const productId = Number(productIdParam);
      if (!Number.isNaN(productId)) {
        await db
          .delete(cartItems)
          .where(
            and(
              eq(cartItems.sessionId, sessionId),
              eq(cartItems.productId, productId)
            )
          );
      }
    } else {
      await db.delete(cartItems).where(eq(cartItems.sessionId, sessionId));
    }

    const cart = await loadCart(sessionId);
    return attachCookie(NextResponse.json(cart), sessionId, isNew);
  } catch (err) {
    console.error("DELETE /api/cart error:", err);
    return NextResponse.json(
      { error: "خطا در حذف از سبد خرید" },
      { status: 500 }
    );
  }
}
