import { NextResponse, type NextRequest } from "next/server";

import { updateOrderStatus, type OrderStatus } from "@/lib/queries";

export const dynamic = "force-dynamic";

const statuses: OrderStatus[] = ["pending", "processing", "shipped", "delivered", "cancelled"];

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = (await request.json()) as { status?: string };

  const numericId = Number(id);
  if (!Number.isInteger(numericId) || !body.status || !statuses.includes(body.status as OrderStatus)) {
    return NextResponse.json({ ok: false, message: "درخواست نامعتبر است." }, { status: 400 });
  }

  const order = await updateOrderStatus(numericId, body.status as OrderStatus);
  if (!order) {
    return NextResponse.json({ ok: false, message: "سفارش یافت نشد." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, status: order.status });
}
