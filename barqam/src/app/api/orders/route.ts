import { eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { coupons, orderItems, orders, products } from "@/db/schema";
import { isAdmin } from "@/lib/admin";
import { computeTotals, couponDiscount, orderCode } from "@/lib/pricing";

export const dynamic = "force-dynamic";

const PHONE_RE = /^09\d{9}$/;

type OrderPayload = {
  items?: { id: number; qty: number }[];
  customer?: {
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

export async function GET() {
  if (!(await isAdmin())) {
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  const rows = await db.select().from(orders).orderBy(orders.createdAt);
  return Response.json({ ok: true, orders: rows });
}

export async function POST(request: Request) {
  let payload: OrderPayload;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ ok: false, error: "درخواست نامعتبر است" }, { status: 400 });
  }

  const items = (payload.items ?? []).filter(
    (i) => Number.isFinite(i.id) && i.qty > 0 && i.qty <= 99,
  );
  if (items.length === 0) {
    return Response.json({ ok: false, error: "سبد خرید خالی است" }, { status: 400 });
  }

  const c = payload.customer ?? {};
  const name = (c.name ?? "").trim();
  const phone = (c.phone ?? "").replace(/\s|-/g, "");
  const province = (c.province ?? "").trim();
  const city = (c.city ?? "").trim();
  const address = (c.address ?? "").trim();

  if (name.length < 3)
    return Response.json({ ok: false, error: "نام و نام خانوادگی را کامل وارد کنید" }, { status: 400 });
  if (!PHONE_RE.test(phone))
    return Response.json({ ok: false, error: "شماره موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد" }, { status: 400 });
  if (address.length < 10)
    return Response.json({ ok: false, error: "آدرس دقیق پستی را وارد کنید" }, { status: 400 });
  if (!province || !city)
    return Response.json({ ok: false, error: "استان و شهر را انتخاب کنید" }, { status: 400 });

  const rows = await db
    .select()
    .from(products)
    .where(inArray(products.id, items.map((i) => i.id)));
  const byId = new Map(rows.map((r) => [r.id, r]));

  const priced: { product: (typeof rows)[number]; qty: number }[] = [];
  for (const item of items) {
    const product = byId.get(item.id);
    if (!product) {
      return Response.json({ ok: false, error: "یکی از محصولات سبد موجود نیست" }, { status: 400 });
    }
    if (product.stock < item.qty) {
      return Response.json(
        { ok: false, error: `موجودی «${product.name}» کافی نیست (${product.stock} عدد در انبار)` },
        { status: 409 },
      );
    }
    priced.push({ product, qty: item.qty });
  }

  const couponCode = (payload.couponCode ?? "").trim().toUpperCase();
  let discount = 0;
  let appliedCode: string | null = null;
  if (couponCode) {
    const [coupon] = await db
      .select()
      .from(coupons)
      .where(eq(coupons.code, couponCode))
      .limit(1);
    if (coupon && coupon.active) {
      const subtotal = priced.reduce((s, l) => s + l.product.price * l.qty, 0);
      discount = couponDiscount(coupon, subtotal);
      if (discount > 0) appliedCode = coupon.code;
    }
  }

  const totals = computeTotals(
    priced.map((l) => ({ price: l.product.price, qty: l.qty })),
    { discount, installation: Boolean(payload.installation) },
  );

  const paymentMethod = ["online", "installment", "cod"].includes(payload.paymentMethod ?? "")
    ? (payload.paymentMethod as string)
    : "online";

  const code = orderCode();

  const result = await db.transaction(async (tx) => {
    const [order] = await tx
      .insert(orders)
      .values({
        code,
        customerName: name,
        phone,
        email: (c.email ?? "").trim() || null,
        province,
        city,
        address,
        postalCode: (c.postalCode ?? "").trim() || null,
        deliveryDate: (c.deliveryDate ?? "").trim() || null,
        note: (c.note ?? "").trim() || null,
        paymentMethod,
        status: paymentMethod === "cod" ? "processing" : "pending",
        couponCode: appliedCode,
        itemsCount: totals.itemCount,
        subtotal: totals.subtotal,
        discount: totals.discount,
        shipping: totals.shipping,
        installation: totals.installation,
        total: totals.total,
      })
      .returning();

    await tx.insert(orderItems).values(
      priced.map((l) => ({
        orderId: order.id,
        productId: l.product.id,
        name: l.product.name,
        brand: l.product.brand,
        image: l.product.images[0] ?? null,
        price: l.product.price,
        quantity: l.qty,
      })),
    );

    for (const line of priced) {
      await tx
        .update(products)
        .set({
          stock: sql`${products.stock} - ${line.qty}`,
          soldCount: sql`${products.soldCount} + ${line.qty}`,
        })
        .where(eq(products.id, line.product.id));
    }

    return order;
  });

  return Response.json({
    ok: true,
    code: result.code,
    orderId: result.id,
    total: result.total,
    status: result.status,
  });
}
