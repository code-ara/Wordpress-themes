import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import {
  cartItems,
  coupons,
  orderItems,
  orders,
  products,
} from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { getOrCreateCartSession, isAdminAuthenticated } from "@/lib/session";
import { desc, eq, inArray, or, sql } from "drizzle-orm";
import { z } from "zod";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    await ensureSeeded();
    const { searchParams } = new URL(request.url);
    const trackingCode = searchParams.get("trackingCode")?.trim();
    const phone = searchParams.get("phone")?.trim();

    if (trackingCode || phone) {
      const normalizedQuery = (trackingCode || phone || "").trim();
      const matchedOrders = await db
        .select()
        .from(orders)
        .where(
          or(
            eq(orders.trackingCode, normalizedQuery.toUpperCase()),
            eq(orders.customerPhone, normalizedQuery)
          )
        )
        .orderBy(desc(orders.createdAt));

      if (matchedOrders.length === 0) {
        return NextResponse.json({ orders: [] });
      }

      const orderIds = matchedOrders.map((o) => o.id);
      const items = await db
        .select()
        .from(orderItems)
        .where(inArray(orderItems.orderId, orderIds));

      const itemsByOrder = new Map<number, typeof items>();
      for (const item of items) {
        const list = itemsByOrder.get(item.orderId) ?? [];
        list.push(item);
        itemsByOrder.set(item.orderId, list);
      }

      return NextResponse.json({
        orders: matchedOrders.map((o) => ({
          ...o,
          items: itemsByOrder.get(o.id) ?? [],
        })),
      });
    }

    // Admin list all orders
    const isAdmin = await isAdminAuthenticated();
    if (!isAdmin) {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
    }

    const allOrders = await db
      .select()
      .from(orders)
      .orderBy(desc(orders.createdAt))
      .limit(100);

    const orderIds = allOrders.map((o) => o.id);
    const items =
      orderIds.length > 0
        ? await db
            .select()
            .from(orderItems)
            .where(inArray(orderItems.orderId, orderIds))
        : [];

    const itemsByOrder = new Map<number, typeof items>();
    for (const item of items) {
      const list = itemsByOrder.get(item.orderId) ?? [];
      list.push(item);
      itemsByOrder.set(item.orderId, list);
    }

    return NextResponse.json({
      orders: allOrders.map((o) => ({
        ...o,
        items: itemsByOrder.get(o.id) ?? [],
      })),
    });
  } catch (err) {
    console.error("GET /api/orders error:", err);
    return NextResponse.json(
      { error: "خطا در دریافت سفارش‌ها" },
      { status: 500 }
    );
  }
}

const createOrderSchema = z.object({
  customerName: z.string().min(3, "نام و نام خانوادگی الزامی است"),
  customerPhone: z.string().min(10, "شماره موبایل معتبر وارد کنید"),
  customerEmail: z.string().optional().default(""),
  province: z.string().min(2, "استان را انتخاب کنید"),
  city: z.string().min(2, "شهر را وارد کنید"),
  address: z.string().min(8, "آدرس پستی کامل را وارد کنید"),
  postalCode: z.string().min(5, "کد پستی را وارد کنید"),
  companyName: z.string().optional().default(""),
  nationalId: z.string().optional().default(""),
  notes: z.string().optional().default(""),
  shippingMethod: z.enum(["pishtaz", "express", "tipax"]).default("pishtaz"),
  paymentMethod: z.enum(["online", "cod"]).default("online"),
  couponCode: z.string().optional().nullable(),
});

export async function POST(request: NextRequest) {
  try {
    await ensureSeeded();
    const { sessionId } = await getOrCreateCartSession();
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "لطفاً تمام فیلدهای ضروری فرم ارسال را تکمیل کنید",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const cartRows = await db
      .select({
        cartId: cartItems.id,
        productId: products.id,
        title: products.title,
        imageUrl: products.imageUrl,
        price: products.price,
        salePrice: products.salePrice,
        stock: products.stock,
        quantity: cartItems.quantity,
      })
      .from(cartItems)
      .innerJoin(products, eq(cartItems.productId, products.id))
      .where(eq(cartItems.sessionId, sessionId));

    if (cartRows.length === 0) {
      return NextResponse.json(
        { error: "سبد خرید شما خالی است" },
        { status: 400 }
      );
    }

    for (const row of cartRows) {
      if (row.stock < row.quantity) {
        return NextResponse.json(
          { error: `موجودی کالای «${row.title}» کافی نیست` },
          { status: 400 }
        );
      }
    }

    const subtotal = cartRows.reduce(
      (sum, r) => sum + (r.salePrice ?? r.price) * r.quantity,
      0
    );

    let discountAmount = 0;
    let appliedCouponCode: string | null = null;

    if (parsed.data.couponCode && parsed.data.couponCode.trim()) {
      const normalizedCode = parsed.data.couponCode.trim().toUpperCase();
      const [coupon] = await db
        .select()
        .from(coupons)
        .where(eq(coupons.code, normalizedCode))
        .limit(1);

      if (coupon && coupon.isActive && subtotal >= coupon.minOrderAmount) {
        discountAmount =
          coupon.discountType === "percent"
            ? Math.round((subtotal * coupon.discountValue) / 100)
            : Math.min(subtotal, coupon.discountValue);
        appliedCouponCode = coupon.code;
        await db
          .update(coupons)
          .set({ usageCount: sql`${coupons.usageCount} + 1` })
          .where(eq(coupons.id, coupon.id));
      }
    }

    // Free shipping for orders above 3,000,000 Toman
    const baseShipping =
      parsed.data.shippingMethod === "express"
        ? 120000
        : parsed.data.shippingMethod === "tipax"
        ? 95000
        : 65000;
    const shippingCost = subtotal >= 3000000 ? 0 : baseShipping;
    const totalAmount = Math.max(0, subtotal - discountAmount + shippingCost);

    const trackingCode = `TK-1404-${Math.floor(1000 + Math.random() * 9000)}`;

    const [createdOrder] = await db
      .insert(orders)
      .values({
        trackingCode,
        sessionId,
        customerName: parsed.data.customerName.trim(),
        customerPhone: parsed.data.customerPhone.trim(),
        customerEmail: parsed.data.customerEmail?.trim() || "",
        province: parsed.data.province.trim(),
        city: parsed.data.city.trim(),
        address: parsed.data.address.trim(),
        postalCode: parsed.data.postalCode.trim(),
        companyName: parsed.data.companyName?.trim() || "",
        nationalId: parsed.data.nationalId?.trim() || "",
        notes: parsed.data.notes?.trim() || "",
        shippingMethod: parsed.data.shippingMethod,
        shippingCost,
        paymentMethod: parsed.data.paymentMethod,
        couponCode: appliedCouponCode,
        discountAmount,
        subtotal,
        totalAmount,
        status: "processing",
      })
      .returning();

    const itemsPayload = cartRows.map((row) => {
      const unitPrice = row.salePrice ?? row.price;
      return {
        orderId: createdOrder.id,
        productId: row.productId,
        productTitle: row.title,
        productImage: row.imageUrl,
        unitPrice,
        quantity: row.quantity,
        lineTotal: unitPrice * row.quantity,
      };
    });

    await db.insert(orderItems).values(itemsPayload);

    // Update product stock & sales count
    for (const row of cartRows) {
      await db
        .update(products)
        .set({
          stock: sql`GREATEST(0, ${products.stock} - ${row.quantity})`,
          salesCount: sql`${products.salesCount} + ${row.quantity}`,
        })
        .where(eq(products.id, row.productId));
    }

    // Clear cart
    await db.delete(cartItems).where(eq(cartItems.sessionId, sessionId));

    return NextResponse.json(
      {
        order: {
          ...createdOrder,
          items: itemsPayload,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/orders error:", err);
    return NextResponse.json(
      { error: "خطا در ثبت سفارش" },
      { status: 500 }
    );
  }
}
