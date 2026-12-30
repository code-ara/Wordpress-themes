import { NextResponse, type NextRequest } from "next/server";
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { products } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await ensureSeeded();
  const { id } = await params;
  const body = (await request.json()) as { stock?: number; price?: number; isFeatured?: boolean };

  const numericId = Number(id);
  if (!Number.isInteger(numericId)) {
    return NextResponse.json({ ok: false, message: "شناسه نامعتبر است." }, { status: 400 });
  }

  const patch: Partial<typeof products.$inferInsert> = {};
  if (typeof body.stock === "number") patch.stock = Math.max(0, Math.round(body.stock));
  if (typeof body.price === "number" && body.price > 0) patch.price = Math.round(body.price);
  if (typeof body.isFeatured === "boolean") patch.isFeatured = body.isFeatured;

  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ ok: false, message: "تغییری ارسال نشد." }, { status: 400 });
  }

  const [row] = await db
    .update(products)
    .set(patch)
    .where(eq(products.id, numericId))
    .returning();

  if (!row) {
    return NextResponse.json({ ok: false, message: "محصول یافت نشد." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, product: { id: row.id, stock: row.stock, price: row.price } });
}
