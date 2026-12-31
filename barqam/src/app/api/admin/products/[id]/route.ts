import { eq } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";
import { isAdmin } from "@/lib/admin";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await isAdmin())) {
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const body = (await request.json()) as {
    price?: number;
    stock?: number;
    featured?: boolean;
    bestSeller?: boolean;
    isNew?: boolean;
  };

  const patch: Record<string, unknown> = {};
  if (typeof body.price === "number" && body.price >= 0) patch.price = Math.round(body.price);
  if (typeof body.stock === "number" && body.stock >= 0) patch.stock = Math.round(body.stock);
  if (typeof body.featured === "boolean") patch.featured = body.featured;
  if (typeof body.bestSeller === "boolean") patch.bestSeller = body.bestSeller;
  if (typeof body.isNew === "boolean") patch.isNew = body.isNew;

  if (Object.keys(patch).length === 0) {
    return Response.json({ ok: false, error: "تغییری برای ثبت ارسال نشد" }, { status: 400 });
  }

  const [updated] = await db
    .update(products)
    .set(patch)
    .where(eq(products.id, Number(id)))
    .returning();

  if (!updated) {
    return Response.json({ ok: false, error: "محصول پیدا نشد" }, { status: 404 });
  }
  return Response.json({ ok: true, product: updated });
}
