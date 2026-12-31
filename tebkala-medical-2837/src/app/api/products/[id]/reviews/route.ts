import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { products, reviews } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";

export const dynamic = "force-dynamic";

const reviewSchema = z.object({
  authorName: z.string().min(2, "نام خود را وارد کنید"),
  authorRole: z.string().optional().default("خریدار کالا"),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().min(5, "متن دیدگاه حداقل ۵ کاراکتر باشد"),
});

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await ensureSeeded();
    const { id } = await context.params;
    const productId = Number(id);
    if (Number.isNaN(productId)) {
      return NextResponse.json({ error: "شناسه محصول نامعتبر است" }, { status: 400 });
    }

    const body = await request.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "لطفاً اطلاعات دیدگاه را کامل وارد کنید" },
        { status: 400 }
      );
    }

    const [created] = await db
      .insert(reviews)
      .values({
        productId,
        authorName: parsed.data.authorName.trim(),
        authorRole: parsed.data.authorRole.trim() || "خریدار کالا",
        rating: parsed.data.rating,
        comment: parsed.data.comment.trim(),
        isVerified: true,
      })
      .returning();

    // Recalculate product rating and reviewCount
    const [stats] = await db
      .select({
        avgRating: sql<number>`ROUND(AVG(${reviews.rating})::numeric, 1)::float`,
        total: sql<number>`COUNT(*)::int`,
      })
      .from(reviews)
      .where(eq(reviews.productId, productId));

    if (stats) {
      await db
        .update(products)
        .set({
          rating: stats.avgRating || 5,
          reviewCount: stats.total || 1,
        })
        .where(eq(products.id, productId));
    }

    return NextResponse.json({ review: created, stats }, { status: 201 });
  } catch (err) {
    console.error("POST /api/products/[id]/reviews error:", err);
    return NextResponse.json({ error: "خطا در ثبت دیدگاه" }, { status: 500 });
  }
}
