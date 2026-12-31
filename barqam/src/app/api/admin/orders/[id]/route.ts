import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { isAdmin } from "@/lib/admin";

export const dynamic = "force-dynamic";

const STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"];

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await isAdmin())) {
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const { status } = (await request.json()) as { status?: string };

  if (!status || !STATUSES.includes(status)) {
    return Response.json({ ok: false, error: "وضعیت نامعتبر است" }, { status: 400 });
  }

  const [updated] = await db
    .update(orders)
    .set({ status })
    .where(eq(orders.id, Number(id)))
    .returning();

  if (!updated) {
    return Response.json({ ok: false, error: "سفارش پیدا نشد" }, { status: 404 });
  }
  return Response.json({ ok: true, order: updated });
}
