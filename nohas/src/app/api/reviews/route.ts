import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { products as productsTable, reviews as reviewsTable } from "@/db/schema";
import { getProductBySlug, getProductReviews } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug");
  if (!slug) {
    return Response.json({ error: "شناسه محصول مشخص نشده است." }, { status: 400 });
  }
  const reviews = await getProductReviews(slug);
  return Response.json({ reviews });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      slug?: string;
      author?: string;
      city?: string;
      rating?: number;
      title?: string;
      comment?: string;
    };
    const slug = String(body.slug ?? "").trim();
    const author = String(body.author ?? "").trim();
    const city = String(body.city ?? "").trim() || "ایران";
    const title = String(body.title ?? "").trim();
    const comment = String(body.comment ?? "").trim();
    const rating = Math.min(5, Math.max(1, Number(body.rating) || 5));

    if (!slug || author.length < 2 || comment.length < 8) {
      return Response.json(
        { error: "لطفاً نام و دیدگاهی حداقل ۸ نویسه بنویسید." },
        { status: 400 },
      );
    }

    const product = await getProductBySlug(slug);
    if (!product) {
      return Response.json({ error: "محصول موردنظر یافت نشد." }, { status: 404 });
    }

    try {
      await db.insert(reviewsTable).values({
        productSlug: slug,
        author,
        city,
        rating,
        title: title || "دیدگاه خریدار",
        comment,
        verified: false,
      });

      const stats = await db
        .select({
          avg: sql<number>`coalesce(avg(${reviewsTable.rating}), 5)`,
        })
        .from(reviewsTable)
        .where(eq(reviewsTable.productSlug, slug));

      const avgRating = Math.round(((stats[0]?.avg ?? rating) + Number.EPSILON) * 10) / 10;

      await db
        .update(productsTable)
        .set({
          rating: avgRating,
          reviewsCount: sql`${productsTable.reviewsCount} + 1`,
        })
        .where(eq(productsTable.slug, slug));

      const reviews = await getProductReviews(slug);
      return Response.json({ ok: true, reviews, rating: avgRating });
    } catch (dbErr) {
      console.warn("[reviews] DB insert failed:", (dbErr as Error)?.message);
      return Response.json(
        { error: "ذخیره در دیتابیس ممکن نشد؛ لطفاً دوباره تلاش کنید." },
        { status: 503 },
      );
    }
  } catch {
    return Response.json({ error: "درخواست نامعتبر است." }, { status: 400 });
  }
}
