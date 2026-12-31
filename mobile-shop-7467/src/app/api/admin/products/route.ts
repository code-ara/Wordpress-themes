import { eq } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";
import { isAdmin } from "@/lib/auth";
import { normalizePayload, type ProductPayload } from "@/lib/product-payload";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return Response.json({ ok: false, error: "دسترسی غیرمجاز." }, { status: 401 });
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

  try {
    const existing = await db
      .select({ id: products.id })
      .from(products)
      .where(eq(products.slug, normalized.values.slug))
      .limit(1);
    if (existing[0]) {
      return Response.json(
        { ok: false, error: "این نامک (slug) قبلاً استفاده شده است." },
        { status: 400 },
      );
    }

    const inserted = await db.insert(products).values(normalized.values).returning();
    return Response.json({ ok: true, product: inserted[0] });
  } catch {
    return Response.json({ ok: false, error: "ذخیره محصول انجام نشد." }, { status: 500 });
  }
}
