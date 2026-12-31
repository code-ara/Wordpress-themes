import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders, orderItems, products } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { customerName, phone, address, city, notes, items } = body as {
      customerName: string;
      phone: string;
      address: string;
      city: string;
      notes?: string;
      items: { productId: number; quantity: number; price: number }[];
    };

    if (!customerName || !phone || !address || !items?.length) {
      return NextResponse.json({ error: "اطلاعات ناقص است" }, { status: 400 });
    }

    const total = items.reduce((s, i) => s + i.price * i.quantity, 0);

    const [order] = await db
      .insert(orders)
      .values({ customerName, phone, address, city, notes: notes ?? "", total, status: "pending" })
      .returning();

    await db.insert(orderItems).values(
      items.map((i) => ({ orderId: order.id, productId: i.productId, quantity: i.quantity, price: i.price }))
    );

    // کاهش موجودی
    for (const i of items) {
      const [p] = await db.select().from(products).where(eq(products.id, i.productId)).limit(1);
      if (p) {
        await db
          .update(products)
          .set({ stock: Math.max(0, p.stock - i.quantity) })
          .where(eq(products.id, i.productId));
      }
    }

    return NextResponse.json({ ok: true, orderId: order.id, total });
  } catch (err) {
    console.error("order error", err);
    return NextResponse.json({ error: "خطا در ثبت سفارش" }, { status: 500 });
  }
}

export async function GET() {
  const all = await db.select().from(orders).orderBy(orders.id);
  return NextResponse.json(all);
}
