import { NextResponse } from "next/server";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { products, categories, brands, posts } from "@/lib/catalog";

export async function POST() {
  try {
    // categories
    for (const c of categories) {
      try {
        await db.insert(schema.categories).values({
          slug: c.slug, name: c.name, description: c.description, image: c.image, icon: c.icon,
          isFeatured: !!c.isFeatured, sortOrder: 0,
        }).onConflictDoNothing();
      } catch {}
    }
    for (const b of brands) {
      try {
        await db.insert(schema.brands).values({ slug: b.slug, name: b.name, country: b.country }).onConflictDoNothing();
      } catch {}
    }
    let inserted = 0;
    for (const p of products) {
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await db.insert(schema.products).values({
          slug: p.slug, name: p.name, shortDesc: p.shortDesc, description: p.description,
          categorySlug: p.categorySlug, brandSlug: p.brandSlug, price: p.price,
          comparePrice: p.comparePrice ?? null, sku: p.sku, stock: p.stock, image: p.image,
          gallery: p.gallery as unknown as string[], rating: p.rating, reviewsCount: p.reviewsCount,
          soldCount: p.soldCount, isFeatured: !!p.isFeatured, isNew: !!p.isNew, isOnSale: !!p.isOnSale,
          tags: p.tags, specs: p.specs as unknown as Record<string, string>,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } as any).onConflictDoNothing();
        inserted++;
      } catch {}
    }
    for (const post of posts) {
      try {
        await db.insert(schema.posts).values({
          slug: post.slug, title: post.title, excerpt: post.excerpt, body: post.excerpt,
          image: post.image, category: post.category, author: post.author, readTime: post.readTime, isFeatured: true,
        }).onConflictDoNothing();
      } catch {}
    }
    try {
      await db.insert(schema.coupons).values({ code: "TEBKALA10", percent: 10, active: true }).onConflictDoNothing();
      await db.insert(schema.coupons).values({ code: "SALAMAT15", percent: 15, active: true }).onConflictDoNothing();
    } catch {}
    return NextResponse.json({ ok: true, inserted });
  } catch (e) {
    return NextResponse.json({ ok: false, error: String(e) }, { status: 500 });
  }
}

export async function GET() {
  return POST();
}
