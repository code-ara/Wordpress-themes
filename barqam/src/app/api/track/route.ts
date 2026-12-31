import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { orderItems, orders } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const sp = new URL(request.url).searchParams;
  const code = (sp.get("code") ?? "").trim().toUpperCase();
  const phone = (sp.get("phone") ?? "").replace(/\s|-/g, "");

  if (!code || !phone) {
    return Response.json({ ok: false, error: "کد پیگیری و شماره موبایل الزامی است" });
  }

  const [order] = await db
    .select()
    .from(orders)
    .where(and(eq(orders.code, code), eq(orders.phone, phone)))
    .limit(1);

  if (!order) {
    return Response.json({ ok: false, error: "سفارشی با این اطلاعات پیدا نشد" });
  }

  const items = await db
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, order.id));

  return Response.json({ ok: true, order, items });
}
