import { db } from "@/db";
import { orders } from "@/db/schema";
import { desc } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = await db.select().from(orders).orderBy(desc(orders.id)).limit(100);
  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (!body.customerName || !body.phone || !body.address || !body.items?.length) {
    return NextResponse.json({ error: "اطلاعات ناقص است" }, { status: 400 });
  }
  const [row] = await db.insert(orders).values({
    customerName: body.customerName,
    phone: body.phone,
    address: body.address,
    city: body.city || "تهران",
    paymentMethod: body.paymentMethod || "online",
    total: Number(body.total),
    status: body.paymentMethod === "cod" ? "در انتظار ارسال" : "در انتظار پرداخت",
    items: body.items,
  }).returning();
  return NextResponse.json(row, { status: 201 });
}
