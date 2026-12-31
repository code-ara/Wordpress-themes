import { db } from "@/db";
import { products, categories } from "@/db/schema";
import { NextResponse } from "next/server";
import { PRODUCTS, CATEGORIES } from "@/lib/data";

export async function GET() {
  for (const c of CATEGORIES) await db.insert(categories).values(c).onConflictDoNothing();
  const cats = await db.select().from(categories);
  const map = new Map(cats.map((c) => [c.slug, c.id]));
  let n = 0;
  for (const p of PRODUCTS) {
    const r = await db.insert(products).values({
      name: p.name, slug: p.slug, categoryId: map.get(p.categorySlug) ?? null,
      brand: p.brand, price: p.price, oldPrice: p.oldPrice ?? null, stock: p.stock,
      rating: p.rating, reviewsCount: p.reviewsCount, image: p.image, images: p.images,
      description: p.description, specs: p.specs,
      isFeatured: p.isFeatured ?? false, isBestseller: p.isBestseller ?? false, isNew: p.isNew ?? false,
    }).onConflictDoNothing().returning();
    if (r.length) n++;
  }
  return NextResponse.json({ ok: true, inserted: n });
}
