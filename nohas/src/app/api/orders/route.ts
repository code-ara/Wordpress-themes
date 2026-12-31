import { db } from "@/db";
import { orders as ordersTable } from "@/db/schema";
import { getAllProducts } from "@/lib/queries";
import {
  BASE_SHIPPING_COST,
  COUPONS,
  EXPRESS_SHIPPING_COST,
  FREE_SHIPPING_THRESHOLD,
  toEnDigits,
} from "@/lib/format";

export const dynamic = "force-dynamic";

interface IncomingItem {
  slug: string;
  qty: number;
  color?: string;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      customerName?: string;
      phone?: string;
      email?: string;
      province?: string;
      city?: string;
      address?: string;
      postalCode?: string;
      shippingMethod?: string;
      paymentMethod?: string;
      couponCode?: string;
      notes?: string;
      items?: IncomingItem[];
    };

    const phone = toEnDigits(String(body.phone ?? "")).replace(/\D/g, "");
    const postalCode = toEnDigits(String(body.postalCode ?? "")).replace(/\D/g, "");
    const customerName = String(body.customerName ?? "").trim();
    const city = String(body.city ?? "").trim();
    const address = String(body.address ?? "").trim();

    if (customerName.length < 3 || phone.length !== 11 || !phone.startsWith("09")) {
      return Response.json(
        { error: "نام کامل و شماره موبایل معتبر (۰۹۱۲۳۴۵۶۷۸۹) را وارد کنید." },
        { status: 400 },
      );
    }
    if (!city || address.length < 10 || postalCode.length !== 10) {
      return Response.json(
        { error: "لطفاً شهر، کد پستی ۱۰ رقمی و نشانی کامل را تکمیل کنید." },
        { status: 400 },
      );
    }
    const items = Array.isArray(body.items) ? body.items : [];
    if (items.length === 0) {
      return Response.json({ error: "سبد خرید خالی است." }, { status: 400 });
    }

    const catalog = await getAllProducts();
    const orderItems: {
      slug: string;
      name: string;
      price: number;
      qty: number;
      image: string;
      color?: string;
    }[] = [];

    for (const raw of items) {
      const p = catalog.find((c) => c.slug === raw.slug);
      if (!p) continue;
      const qty = Math.max(1, Math.min(20, Math.round(Number(raw.qty) || 1)));
      const colorOpt = raw.color
        ? p.colors.find((c) => c.name === raw.color) ?? p.colors[0]
        : p.colors[0];
      orderItems.push({
        slug: p.slug,
        name: p.name,
        price: p.price,
        qty,
        image: colorOpt?.image ?? p.images[0],
        color: colorOpt?.name,
      });
    }

    if (orderItems.length === 0) {
      return Response.json({ error: "محصول معتبری در سبد وجود ندارد." }, { status: 400 });
    }

    const subtotal = orderItems.reduce((s, i) => s + i.price * i.qty, 0);
    const code = String(body.couponCode ?? "")
      .trim()
      .toUpperCase();
    const percent = COUPONS[code]?.percent ?? 0;
    const discount = Math.round((subtotal * percent) / 100);

    const shippingMethod = body.shippingMethod === "express" ? "express" : "post";
    const shippingCost =
      shippingMethod === "express"
        ? EXPRESS_SHIPPING_COST
        : subtotal >= FREE_SHIPPING_THRESHOLD
          ? 0
          : BASE_SHIPPING_COST;

    const total = subtotal - discount + shippingCost;
    const randDigits = String(Math.floor(10000 + Math.random() * 89999));
    const orderNumber = `NH-${randDigits}`;
    const trackingCode = `7264${String(Math.floor(1000000000000000 + Math.random() * 8999999999999999))}`;

    await db.insert(ordersTable).values({
      orderNumber,
      trackingCode,
      customerName,
      phone,
      email: String(body.email ?? "").trim(),
      province: String(body.province ?? "").trim(),
      city,
      address,
      postalCode,
      shippingMethod,
      shippingLabel:
        shippingMethod === "express"
          ? "ارسال اکسپرس ویژه (۲۴ ساعته)"
          : "پست پیشتاز بیمه‌شده (۳ تا ۵ روز کاری)",
      shippingCost,
      paymentMethod: body.paymentMethod === "card" ? "card" : "online",
      subtotal,
      discount,
      total,
      couponCode: percent > 0 ? code : "",
      notes: String(body.notes ?? "").slice(0, 600),
      items: orderItems,
      status: "پرداخت شده — در حال آماده‌سازی در کارگاه",
    });

    return Response.json({
      ok: true,
      orderNumber,
      trackingCode,
      total,
      subtotal,
      discount,
      shippingCost,
    });
  } catch (err) {
    console.error("[orders] create failed:", err);
    return Response.json(
      { error: "ثبت سفارش با خطا مواجه شد. لطفاً چند لحظه دیگر دوباره امتحان کنید." },
      { status: 500 },
    );
  }
}
