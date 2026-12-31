import { NextResponse } from "next/server";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { products as catalog } from "@/lib/catalog";

export async function GET() {
  try {
    const rows = await db.select().from(schema.products);
    if (rows.length > 0) return NextResponse.json({ products: rows });
  } catch {}
  return NextResponse.json({
    products: catalog.map((p) => ({
      slug: p.slug, name: p.name, shortDesc: p.shortDesc, description: p.description,
      categorySlug: p.categorySlug, brandSlug: p.brandSlug, price: p.price,
      comparePrice: p.comparePrice, sku: p.sku, stock: p.stock, image: p.image,
      gallery: p.gallery, rating: p.rating, reviewsCount: p.reviewsCount,
      soldCount: p.soldCount, isFeatured: p.isFeatured, isNew: p.isNew, isOnSale: p.isOnSale,
      tags: p.tags, specs: p.specs,
    })),
    fallback: true,
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const inserted = await db.insert(schema.products).values({
      slug: body.slug,
      name: body.name,
      shortDesc: body.shortDesc ?? "",
      description: body.description ?? "",
      categorySlug: body.categorySlug ?? "diagnostic",
      brandSlug: body.brandSlug ?? "zenith",
      price: Number(body.price) || 0,
      comparePrice: body.comparePrice ? Number(body.comparePrice) : null,
      sku: body.sku ?? "",
      stock: Number(body.stock) || 0,
      image: body.image ?? "",
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      gallery: (body.gallery ?? []) as any,
      rating: Number(body.rating) || 4.5,
      reviewsCount: 0,
      soldCount: 0,
      isFeatured: !!body.isFeatured,
      isNew: !!body.isNew,
      isOnSale: !!body.isOnSale,
      tags: body.tags ?? "",
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      specs: (body.specs ?? {}) as any,
    }).returning();
    return NextResponse.json({ ok: true, product: inserted[0] });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 });
  }
}
