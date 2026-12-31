import { NextResponse } from "next/server";
import { db } from "@/db";
import { categories, coupons, orders, posts, products } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { isAdminAuthenticated } from "@/lib/session";
import { count, desc, lte, ne, sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureSeeded();
    const isAdmin = await isAdminAuthenticated();
    if (!isAdmin) {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
    }

    const [{ value: productCount }] = await db
      .select({ value: count() })
      .from(products);
    const [{ value: categoryCount }] = await db
      .select({ value: count() })
      .from(categories);
    const [{ value: orderCount }] = await db
      .select({ value: count() })
      .from(orders);
    const [{ value: postCount }] = await db
      .select({ value: count() })
      .from(posts);
    const [{ value: couponCount }] = await db
      .select({ value: count() })
      .from(coupons);

    const [revenueRow] = await db
      .select({
        totalRevenue: sql<number>`COALESCE(SUM(${orders.totalAmount}), 0)::bigint`,
      })
      .from(orders)
      .where(ne(orders.status, "cancelled"));

    const lowStockProducts = await db
      .select({
        id: products.id,
        title: products.title,
        sku: products.sku,
        stock: products.stock,
        price: products.price,
      })
      .from(products)
      .where(lte(products.stock, 10))
      .orderBy(products.stock)
      .limit(8);

    const recentOrders = await db
      .select()
      .from(orders)
      .orderBy(desc(orders.createdAt))
      .limit(5);

    return NextResponse.json({
      stats: {
        productCount,
        categoryCount,
        orderCount,
        postCount,
        couponCount,
        totalRevenue: Number(revenueRow?.totalRevenue ?? 0),
      },
      lowStockProducts,
      recentOrders,
    });
  } catch (err) {
    console.error("GET /api/admin/stats error:", err);
    return NextResponse.json(
      { error: "خطا در دریافت آمار پیشخوان" },
      { status: 500 }
    );
  }
}
