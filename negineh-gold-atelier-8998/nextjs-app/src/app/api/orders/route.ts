import { eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { coupons, orderItems, orders, products } from "@/db/schema";
import { getRate, rateLike } from "@/lib/data";
import { productPrice, shippingFor } from "@/lib/pricing";

export const dynamic = "force-dynamic";

type IncomingItem = { productId: number; qty: number };

type Payload = {
  customerName?: string;
  phone?: string;
  email?: string;
  province?: string;
  city?: string;
  address?: string;
  postalCode?: string;
  note?: string;
  paymentMethod?: string;
  couponCode?: string;
  items?: IncomingItem[];
};

function normalizePhone(value: string) {
  const fa = "۰۱۲۳۴۵۶۷۸۹";
  return value
    .split("")
    .map((char) => {
      const index = fa.indexOf(char);
      return index >= 0 ? String(index) : char;
    })
    .join("");
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as Payload;
    const items = (payload.items ?? []).filter(
      (item) => Number.isFinite(item.productId) && Number(item.productId) > 0 && Number(item.qty) > 0,
    );

    if (items.length === 0) {
      return Response.json({ ok: false, message: "سبد خرید خالی است." }, { status: 400 });
    }
    if (!payload.customerName || payload.customerName.trim().length < 3) {
      return Response.json({ ok: false, message: "نام خریدار را کامل وارد کنید." }, { status: 400 });
    }
    const phone = normalizePhone((payload.phone ?? "").trim());
    if (!/^0\d{10}$/.test(phone)) {
      return Response.json({ ok: false, message: "شماره‌ی تماس معتبر نیست." }, { status: 400 });
    }
    if (!payload.address || payload.address.trim().length < 10) {
      return Response.json({ ok: false, message: "نشانی پستی کامل نیست." }, { status: 400 });
    }

    const ids = items.map((item) => Number(item.productId));
    const rows = await db.select().from(products).where(inArray(products.id, ids));
    if (rows.length === 0) {
      return Response.json({ ok: false, message: "محصولات یافت نشد." }, { status: 400 });
    }

    const rate = rateLike(await getRate());
    const lines = items
      .map((item) => {
        const product = rows.find((row) => row.id === Number(item.productId));
        if (!product) return null;
        const qty = Math.max(1, Math.min(20, Math.floor(Number(item.qty))));
        const unitPrice = productPrice(product, rate);
        return {
          product,
          qty,
          unitPrice,
          lineTotal: unitPrice * qty,
        };
      })
      .filter((line): line is NonNullable<typeof line> => line !== null);

    if (lines.length === 0) {
      return Response.json({ ok: false, message: "محصولات یافت نشد." }, { status: 400 });
    }

    const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
    const goldWeight = lines.reduce((sum, line) => sum + Number(line.product.weight) * line.qty, 0);
    const itemsCount = lines.reduce((sum, line) => sum + line.qty, 0);

    let discount = 0;
    let couponCode = "";
    if (payload.couponCode) {
      const code = payload.couponCode.trim().toUpperCase();
      const found = await db.select().from(coupons).where(eq(coupons.code, code)).limit(1);
      if (found[0]?.active) {
        const raw = Math.round((subtotal * found[0].percent) / 100);
        discount = found[0].maxDiscount > 0 ? Math.min(raw, found[0].maxDiscount) : raw;
        couponCode = code;
      }
    }

    const shipping = shippingFor(subtotal);
    const total = Math.max(0, subtotal - discount) + shipping;
    const code = `NG-${Date.now().toString(36).toUpperCase()}`;

    const [order] = await db
      .insert(orders)
      .values({
        code,
        customerName: payload.customerName.trim(),
        phone,
        email: (payload.email ?? "").trim(),
        province: (payload.province ?? "").trim(),
        city: (payload.city ?? "").trim(),
        address: payload.address.trim(),
        postalCode: normalizePhone((payload.postalCode ?? "").trim()),
        note: (payload.note ?? "").trim(),
        itemsCount,
        goldWeight: goldWeight.toFixed(2),
        subtotal,
        discount,
        shipping,
        total,
        couponCode,
        paymentMethod: payload.paymentMethod ?? "online",
        status: payload.paymentMethod === "online" ? "در انتظار پرداخت" : "در حال پردازش",
      })
      .returning();

    await db.insert(orderItems).values(
      lines.map((line) => ({
        orderId: order.id,
        productId: line.product.id,
        title: line.product.title,
        image: line.product.images[0] ?? "",
        karat: line.product.karat,
        weight: Number(line.product.weight).toFixed(2),
        unitPrice: line.unitPrice,
        qty: line.qty,
        lineTotal: line.lineTotal,
      })),
    );

    for (const line of lines) {
      await db
        .update(products)
        .set({
          stock: sql`greatest(${products.stock} - ${line.qty}, 0)`,
          sales: sql`${products.sales} + ${line.qty}`,
        })
        .where(eq(products.id, line.product.id));
    }

    return Response.json({
      ok: true,
      message: "سفارش با موفقیت ثبت شد.",
      code: order.code,
      total: order.total,
    });
  } catch (error) {
    console.error("order failed", error);
    return Response.json({ ok: false, message: "خطای سرور در ثبت سفارش." }, { status: 500 });
  }
}
