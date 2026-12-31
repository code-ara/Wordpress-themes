import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { categories, products, reviews } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { isAdminAuthenticated } from "@/lib/session";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";

export const dynamic = "force-dynamic";

const updateProductSchema = z.object({
  title: z.string().min(3).optional(),
  brand: z.string().min(1).optional(),
  categoryId: z.coerce.number().int().positive().optional(),
  price: z.coerce.number().int().positive().optional(),
  salePrice: z.coerce.number().int().positive().nullable().optional(),
  stock: z.coerce.number().int().min(0).optional(),
  shortDescription: z.string().optional(),
  description: z.string().optional(),
  warranty: z.string().optional(),
  isFeatured: z.boolean().optional(),
  isFlashSale: z.boolean().optional(),
  imageUrl: z.string().optional(),
});

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await ensureSeeded();
    const { id } = await context.params;
    const numericId = Number(id);

    const whereCondition = !Number.isNaN(numericId)
      ? eq(products.id, numericId)
      : eq(products.slug, id);

    const [product] = await db
      .select({
        id: products.id,
        title: products.title,
        slug: products.slug,
        sku: products.sku,
        categoryId: products.categoryId,
        categoryName: categories.name,
        categorySlug: categories.slug,
        brand: products.brand,
        shortDescription: products.shortDescription,
        description: products.description,
        price: products.price,
        salePrice: products.salePrice,
        stock: products.stock,
        imageUrl: products.imageUrl,
        gallery: products.gallery,
        specs: products.specs,
        warranty: products.warranty,
        licenseCode: products.licenseCode,
        isFeatured: products.isFeatured,
        isFlashSale: products.isFlashSale,
        rating: products.rating,
        reviewCount: products.reviewCount,
        salesCount: products.salesCount,
        createdAt: products.createdAt,
      })
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .where(whereCondition)
      .limit(1);

    if (!product) {
      return NextResponse.json({ error: "محصول یافت نشد" }, { status: 404 });
    }

    const productReviews = await db
      .select()
      .from(reviews)
      .where(eq(reviews.productId, product.id))
      .orderBy(desc(reviews.createdAt));

    return NextResponse.json({ product, reviews: productReviews });
  } catch (err) {
    console.error("GET /api/products/[id] error:", err);
    return NextResponse.json({ error: "خطا در دریافت محصول" }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await ensureSeeded();
    const isAdmin = await isAdminAuthenticated();
    if (!isAdmin) {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
    }

    const { id } = await context.params;
    const numericId = Number(id);
    if (Number.isNaN(numericId)) {
      return NextResponse.json({ error: "شناسه نامعتبر" }, { status: 400 });
    }

    const body = await request.json();
    const parsed = updateProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "مقادیر ورودی نامعتبر است" },
        { status: 400 }
      );
    }

    const [updated] = await db
      .update(products)
      .set(parsed.data)
      .where(eq(products.id, numericId))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "محصول یافت نشد" }, { status: 404 });
    }

    return NextResponse.json({ product: updated });
  } catch (err) {
    console.error("PATCH /api/products/[id] error:", err);
    return NextResponse.json({ error: "خطا در ویرایش محصول" }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await ensureSeeded();
    const isAdmin = await isAdminAuthenticated();
    if (!isAdmin) {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
    }

    const { id } = await context.params;
    const numericId = Number(id);
    if (Number.isNaN(numericId)) {
      return NextResponse.json({ error: "شناسه نامعتبر" }, { status: 400 });
    }

    const [deleted] = await db
      .delete(products)
      .where(eq(products.id, numericId))
      .returning();

    if (!deleted) {
      return NextResponse.json({ error: "محصول یافت نشد" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, id: deleted.id });
  } catch (err) {
    console.error("DELETE /api/products/[id] error:", err);
    return NextResponse.json({ error: "خطا در حذف محصول" }, { status: 500 });
  }
}
