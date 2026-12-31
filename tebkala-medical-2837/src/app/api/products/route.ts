import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { categories, products } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { isAdminAuthenticated } from "@/lib/session";
import { slugify } from "@/lib/format";
import {
  and,
  asc,
  desc,
  eq,
  gt,
  gte,
  ilike,
  isNotNull,
  lte,
  or,
  sql,
} from "drizzle-orm";
import { z } from "zod";

export const dynamic = "force-dynamic";

const createProductSchema = z.object({
  title: z.string().min(3),
  sku: z.string().min(2),
  categoryId: z.coerce.number().int().positive(),
  brand: z.string().min(1),
  shortDescription: z.string().min(5),
  description: z.string().min(10),
  price: z.coerce.number().int().positive(),
  salePrice: z.coerce.number().int().positive().nullable().optional(),
  stock: z.coerce.number().int().min(0),
  imageUrl: z.string().min(1).default("/images/prod-bp-monitor.jpg"),
  warranty: z.string().min(2).default("۲۴ ماه گارانتی رسمی"),
  licenseCode: z.string().min(2).default("IMED-1404-9900"),
  isFeatured: z.boolean().optional().default(false),
  isFlashSale: z.boolean().optional().default(false),
  specs: z
    .array(z.object({ label: z.string(), value: z.string() }))
    .optional()
    .default([]),
});

export async function GET(request: NextRequest) {
  try {
    await ensureSeeded();

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim() || "";
    const categorySlug = searchParams.get("category")?.trim() || "";
    const brand = searchParams.get("brand")?.trim() || "";
    const inStock = searchParams.get("inStock") === "true";
    const onSale = searchParams.get("onSale") === "true";
    const flashSale = searchParams.get("flashSale") === "true";
    const featured = searchParams.get("featured") === "true";
    const minPrice = searchParams.get("minPrice")
      ? Number(searchParams.get("minPrice"))
      : null;
    const maxPrice = searchParams.get("maxPrice")
      ? Number(searchParams.get("maxPrice"))
      : null;
    const sort = searchParams.get("sort") || "newest";
    const limit = searchParams.get("limit")
      ? Math.min(Number(searchParams.get("limit")), 100)
      : 50;

    const conditions = [];

    if (search) {
      const pattern = `%${search}%`;
      conditions.push(
        or(
          ilike(products.title, pattern),
          ilike(products.brand, pattern),
          ilike(products.sku, pattern),
          ilike(products.shortDescription, pattern)
        )
      );
    }

    if (categorySlug && categorySlug !== "all") {
      const cat = await db
        .select({ id: categories.id })
        .from(categories)
        .where(eq(categories.slug, categorySlug))
        .limit(1);
      if (cat.length > 0) {
        conditions.push(eq(products.categoryId, cat[0].id));
      } else {
        return NextResponse.json({ products: [], brands: [] });
      }
    }

    if (brand && brand !== "all") {
      conditions.push(eq(products.brand, brand));
    }

    if (inStock) {
      conditions.push(gt(products.stock, 0));
    }

    if (onSale) {
      conditions.push(isNotNull(products.salePrice));
    }

    if (flashSale) {
      conditions.push(eq(products.isFlashSale, true));
    }

    if (featured) {
      conditions.push(eq(products.isFeatured, true));
    }

    const effectivePrice = sql<number>`COALESCE(${products.salePrice}, ${products.price})`;

    if (minPrice !== null && !Number.isNaN(minPrice)) {
      conditions.push(gte(effectivePrice, minPrice));
    }

    if (maxPrice !== null && !Number.isNaN(maxPrice)) {
      conditions.push(lte(effectivePrice, maxPrice));
    }

    let orderByClause;
    switch (sort) {
      case "price_asc":
        orderByClause = asc(effectivePrice);
        break;
      case "price_desc":
        orderByClause = desc(effectivePrice);
        break;
      case "bestselling":
        orderByClause = desc(products.salesCount);
        break;
      case "rating":
        orderByClause = desc(products.rating);
        break;
      case "discount":
        orderByClause = desc(
          sql`CASE WHEN ${products.salePrice} IS NOT NULL THEN ((${products.price} - ${products.salePrice})::float / ${products.price}) ELSE 0 END`
        );
        break;
      default:
        orderByClause = desc(products.createdAt);
    }

    const rows = await db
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
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(orderByClause)
      .limit(limit);

    const allBrands = await db
      .selectDistinct({ brand: products.brand })
      .from(products)
      .orderBy(asc(products.brand));

    return NextResponse.json({
      products: rows,
      brands: allBrands.map((b) => b.brand),
    });
  } catch (err) {
    console.error("GET /api/products error:", err);
    return NextResponse.json(
      { error: "خطا در بارگذاری محصولات" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await ensureSeeded();
    const isAdmin = await isAdminAuthenticated();
    if (!isAdmin) {
      return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = createProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "اطلاعات محصول ناقص یا نامعتبر است", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const baseSlug = slugify(data.title);
    const uniqueSlug = `${baseSlug}-${Math.floor(1000 + Math.random() * 9000)}`;

    const [created] = await db
      .insert(products)
      .values({
        title: data.title,
        slug: uniqueSlug,
        sku: data.sku.toUpperCase(),
        categoryId: data.categoryId,
        brand: data.brand,
        shortDescription: data.shortDescription,
        description: data.description,
        price: data.price,
        salePrice: data.salePrice && data.salePrice < data.price ? data.salePrice : null,
        stock: data.stock,
        imageUrl: data.imageUrl,
        gallery: [data.imageUrl],
        specs: data.specs,
        warranty: data.warranty,
        licenseCode: data.licenseCode,
        isFeatured: data.isFeatured,
        isFlashSale: data.isFlashSale,
      })
      .returning();

    return NextResponse.json({ product: created }, { status: 201 });
  } catch (err: unknown) {
    console.error("POST /api/products error:", err);
    const message =
      err instanceof Error && err.message.includes("unique")
        ? "کد کالا (SKU) تکراری است"
        : "خطا در ثبت محصول جدید";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
