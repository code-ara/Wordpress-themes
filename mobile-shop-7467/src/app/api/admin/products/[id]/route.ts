import { and, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";
import { isAdmin } from "@/lib/auth";
import { normalizePayload, type ProductPayload } from "@/lib/product-payload";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Params) {
  if (!(await isAdmin())) {
    return Response.json({ ok: false, error: "دسترسی غیرمجاز." }, { status: 401 });
  }

  const { id } = await params;
  const productId = Number(id);
  if (!Number.isInteger(productId)) {
    return Response.json({ ok: false, error: "شناسه محصول نامعتبر است." }, { status: 400 });
  }

  let payload: ProductPayload;
  try {
    payload = (await request.json()) as ProductPayload;
  } catch {
    return Response.json({ ok: false, error: "درخواست نامعتبر است." }, { status: 400 });
  }

  const normalized = normalizePayload(payload);
  if ("error" in normalized) {
    return Response.json({ ok: false, error: normalized.error }, { status: 400 });
  }

  const duplicate = await db
    .select({ id: products.id })
    .from(products)
    .where(and(eq(products.slug, normalized.values.slug), ne(products.id, productId)))
    .limit(1);
  if (duplicate[0]) {
    return Response.json({ ok: false, error: "این نامک برای محصول دیگری ثبت شده است." }, { status: 400 });
  }

  const updated = await db
    .update(products)
    .set(normalized.values)
    .where(eq(products.id, productId))
    .returning();

  if (!updated[0]) {
    return Response.json({ ok: false, error: "محصول یافت نشد." }, { status: 404 });
  }

  return Response.json({ ok: true, product: updated[0] });
}

export async function DELETE(_request: Request, { params }: Params) {
  if (!(await isAdmin())) {
    return Response.json({ ok: false, error: "دسترسی غیرمجاز." }, { status: 401 });
  }

  const { id } = await params;
  const productId = Number(id);
  if (!Number.isInteger(productId)) {
    return Response.json({ ok: false, error: "شناسه محصول نامعتبر است." }, { status: 400 });
  }

  const deleted = await db.delete(products).where(eq(products.id, productId)).returning({
    id: products.id,
  });

  if (!deleted[0]) {
    return Response.json({ ok: false, error: "محصول یافت نشد." }, { status: 404 });
  }

  return Response.json({ ok: true });
}
