import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { isAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

const allowedStatuses = ["pending", "processing", "shipped", "delivered", "canceled"];

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) {
    return Response.json({ ok: false, error: "دسترسی غیرمجاز." }, { status: 401 });
  }

  const { id } = await params;
  const orderId = Number(id);
  if (!Number.isInteger(orderId)) {
    return Response.json({ ok: false, error: "شناسه سفارش نامعتبر است." }, { status: 400 });
  }

  let payload: { status?: string };
  try {
    payload = (await request.json()) as { status?: string };
  } catch {
    return Response.json({ ok: false, error: "درخواست نامعتبر است." }, { status: 400 });
  }

  const status = payload.status ?? "";
  if (!allowedStatuses.includes(status)) {
    return Response.json({ ok: false, error: "وضعیت سفارش نامعتبر است." }, { status: 400 });
  }

  const updated = await db
    .update(orders)
    .set({ status })
    .where(eq(orders.id, orderId))
    .returning({ id: orders.id, status: orders.status });

  if (!updated[0]) {
    return Response.json({ ok: false, error: "سفارش یافت نشد." }, { status: 404 });
  }

  return Response.json({ ok: true, order: updated[0] });
}
