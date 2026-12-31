import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { products, reviews } from "@/db/schema";

export const dynamic = "force-dynamic";

function badRequest(message: string) {
  return Response.json({ ok: false, error: message }, { status: 400 });
}

export async function POST(request: Request) {
  let body: {
    productSlug?: string;
    author?: string;
    city?: string;
    rating?: number;
    title?: string;
    text?: string;
    pros?: string[];
    cons?: string[];
  };
  try {
    body = await request.json();
  } catch {
    return badRequest("درخواست نامعتبر است");
  }

  const { productSlug, author, city, rating, title, text, pros, cons } = body;
  const name = (author ?? "").trim();
  const content = (text ?? "").trim();
  const score = Number(rating);

  if (!productSlug) return badRequest("محصول مشخص نشده است");
  if (name.length < 3) return badRequest("نام باید حداقل ۳ حرف باشد");
  if (content.length < 10) return badRequest("متن نظر باید حداقل ۱۰ حرف باشد");
  if (!Number.isFinite(score) || score < 1 || score > 5)
    return badRequest("امتیاز باید بین ۱ تا ۵ باشد");

  const [product] = await db
    .select()
    .from(products)
    .where(eq(products.slug, productSlug))
    .limit(1);
  if (!product) return badRequest("محصول پیدا نشد");

  const [review] = await db
    .insert(reviews)
    .values({
      productId: product.id,
      author: name,
      city: (city ?? "").trim() || null,
      rating: Math.round(score),
      title: (title ?? "").trim() || null,
      body: content,
      pros: (pros ?? []).filter(Boolean).slice(0, 6),
      cons: (cons ?? []).filter(Boolean).slice(0, 6),
      verified: false,
    })
    .returning();

  const stats = await db
    .select({
      avg: sql<number>`coalesce(avg(${reviews.rating}), 0)::numeric`,
      count: sql<number>`count(*)::int`,
    })
    .from(reviews)
    .where(eq(reviews.productId, product.id));

  await db
    .update(products)
    .set({
      rating: Number(Number(stats[0]?.avg ?? product.rating).toFixed(2)),
      reviewCount: Number(stats[0]?.count ?? product.reviewCount + 1),
    })
    .where(and(eq(products.id, product.id)));

  return Response.json({ ok: true, review });
}
