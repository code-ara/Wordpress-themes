import { NextResponse, type NextRequest } from "next/server";

import { createOrder, findCoupon, getProductsBySlugs } from "@/lib/queries";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_COST } from "@/lib/utils";

export const dynamic = "force-dynamic";

const PHONE_RE = /^09\d{9}$/;

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      customer?: {
        name?: string;
        phone?: string;
        email?: string;
        province?: string;
        city?: string;
        address?: string;
        postalCode?: string;
        note?: string;
      };
      paymentMethod?: string;
      couponCode?: string;
      items?: { slug?: string; qty?: number; shade?: string }[];
    };

    const customer = body.customer ?? {};
    const items = Array.isArray(body.items) ? body.items : [];

    if (!customer.name || customer.name.trim().length < 3) {
      return NextResponse.json({ ok: false, message: "نام و نام خانوادگی را کامل وارد کنید." }, { status: 400 });
    }
    const phoneDigits = (customer.phone ?? "").replace(/[^\d]/g, "");
    if (!PHONE_RE.test(phoneDigits)) {
      return NextResponse.json({ ok: false, message: "شماره موبایل معتبر (۰۹xxxxxxxxx) وارد کنید." }, { status: 400 });
    }
    if (!customer.province || !customer.city) {
      return NextResponse.json({ ok: false, message: "استان و شهر را انتخاب کنید." }, { status: 400 });
    }
    if (!customer.address || customer.address.trim().length < 10) {
      return NextResponse.json({ ok: false, message: "آدرس پستی را کامل بنویسید." }, { status: 400 });
    }
    if (items.length === 0) {
      return NextResponse.json({ ok: false, message: "سبد خرید خالی است." }, { status: 400 });
    }

    const normalized = items
      .filter((item) => typeof item.slug === "string")
      .map((item) => ({ slug: item.slug as string, qty: Math.max(1, Math.min(20, Number(item.qty) || 1)), shade: item.shade }));

    const rows = await getProductsBySlugs(normalized.map((item) => item.slug));
    if (rows.length !== normalized.length) {
      return NextResponse.json({ ok: false, message: "برخی محصولات سبد موجود نیستند." }, { status: 400 });
    }

    const bySlug = new Map(rows.map((row) => [row.slug, row]));

    for (const item of normalized) {
      const row = bySlug.get(item.slug)!;
      if (row.stock < item.qty) {
        return NextResponse.json(
          { ok: false, message: `موجودی «${row.name}» کافی نیست (حداکثر ${row.stock} عدد).` },
          { status: 409 },
        );
      }
    }

    const orderItems = normalized.map((item) => {
      const row = bySlug.get(item.slug)!;
      return {
        productId: row.id,
        slug: row.slug,
        name: row.name,
        brand: row.brand,
        price: row.price,
        qty: item.qty,
        image: row.images[0] ?? "",
        shade: item.shade,
      };
    });

    const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.qty, 0);

    let discount = 0;
    let couponCode: string | null = null;
    if (body.couponCode) {
      const coupon = await findCoupon(body.couponCode);
      if (coupon) {
        discount = Math.round((subtotal * coupon.percent) / 100);
        if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
        couponCode = coupon.code;
      }
    }

    const afterDiscount = Math.max(0, subtotal - discount);
    const shipping = afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;

    const order = await createOrder({
      customerName: customer.name.trim(),
      phone: customer.phone!.trim(),
      email: customer.email?.trim() || null,
      province: customer.province,
      city: customer.city,
      address: customer.address.trim(),
      postalCode: customer.postalCode?.trim() || null,
      note: customer.note?.trim() || null,
      paymentMethod: body.paymentMethod === "cod" ? "cod" : "online",
      items: orderItems,
      subtotal,
      discount,
      shipping,
      total: afterDiscount + shipping,
      couponCode,
    });

    return NextResponse.json({
      ok: true,
      code: order.code,
      total: order.total,
    });
  } catch {
    return NextResponse.json({ ok: false, message: "ثبت سفارش با خطا مواجه شد." }, { status: 500 });
  }
}
