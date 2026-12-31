import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { products, reviews } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let payload: { productId?: number; author?: string; rating?: number; body?: string };
  try {
    payload = (await request.json()) as typeof payload;
  } catch {
    return Response.json({ ok: false, error: "درخواست نامعتبر است." }, { status: 400 });
  }

  const productId = Number(payload.productId);
  const author = (payload.author ?? "").trim();
  const bodyText = (payload.body ?? "").trim();
  const rating = Math.min(5, Math.max(1, Math.round(Number(payload.rating) || 5)));

  if (!Number.isInteger(productId)) {
    return Response.json({ ok: false, error: "محصول نامعتبر است." }, { status: 400 });
  }
  if (author.length < 2) {
    return Response.json({ ok: false, error: "نام خود را وارد کنید." }, { status: 400 });
  }
  if (bodyText.length < 10) {
    return Response.json({ ok: false, error: "متن دیدگاه باید حداقل ۱۰ کاراکتر باشد." }, { status: 400 });
  }

  const product = await db.select().from(products).where(eq(products.id, productId)).limit(1);
  if (!product[0]) {
    return Response.json({ ok: false, error: "محصول یافت نشد." }, { status: 404 });
  }

  await db.insert(reviews).values({ productId, author, rating, body: bodyText });

  const [stats] = await db
    .select({
      avg: sql<number>`coalesce(avg(${reviews.rating}), 0)::float`,
      count: sql<number>`count(*)::int`,
    })
    .from(reviews)
    .where(eq(reviews.productId, productId));

  await db
    .update(products)
    .set({
      rating: Math.round((Number(stats?.avg ?? 0) + product[0].rating * 3) / 4 * 10) / 10,
      reviewCount: product[0].reviewCount + 1,
    })
    .where(eq(products.id, productId));

  return Response.json({ ok: true });
}
