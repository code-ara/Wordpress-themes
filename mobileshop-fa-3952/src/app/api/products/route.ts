import { db } from "@/db";
import { products, categories } from "@/db/schema";
import { eq, desc, asc, and, ilike, gte, lte } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { PRODUCTS, CATEGORIES } from "@/lib/data";

export const dynamic = "force-dynamic";

async function ensureSeeded() {
  try {
    const existing = await db.select().from(products).limit(1);
    if (existing.length === 0) {
      // insert categories
      for (const c of CATEGORIES) {
        await db.insert(categories).values(c).onConflictDoNothing();
      }
      const cats = await db.select().from(categories);
      const catMap = new Map(cats.map((c) => [c.slug, c.id]));
      for (const p of PRODUCTS) {
        await db.insert(products).values({
          name: p.name, slug: p.slug, categoryId: catMap.get(p.categorySlug) ?? null,
          brand: p.brand, price: p.price, oldPrice: p.oldPrice ?? null, stock: p.stock,
          rating: p.rating, reviewsCount: p.reviewsCount, image: p.image, images: p.images,
          description: p.description, specs: p.specs,
          isFeatured: p.isFeatured ?? false, isBestseller: p.isBestseller ?? false, isNew: p.isNew ?? false,
        }).onConflictDoNothing();
      }
    }
  } catch (e) {
    console.error("seed error", e);
  }
}

export async function GET(req: NextRequest) {
  await ensureSeeded();
  const { searchParams } = new URL(req.url);
  const cat = searchParams.get("cat");
  const q = searchParams.get("q");
  const sort = searchParams.get("sort");
  const min = searchParams.get("min");
  const max = searchParams.get("max");
  const brand = searchParams.get("brand");

  try {
    const conds: any[] = [];
    if (cat) {
      const c = await db.select().from(categories).where(eq(categories.slug, cat)).limit(1);
      if (c[0]) conds.push(eq(products.categoryId, c[0].id));
    }
    if (q) conds.push(ilike(products.name, `%${q}%`));
    if (brand) conds.push(eq(products.brand, brand));
    if (min) conds.push(gte(products.price, Number(min)));
    if (max) conds.push(lte(products.price, Number(max)));

    let query = db.select().from(products).$dynamic();
    if (conds.length) query = query.where(and(...conds));
    if (sort === "cheap") query = query.orderBy(asc(products.price));
    else if (sort === "expensive") query = query.orderBy(desc(products.price));
    else if (sort === "rating") query = query.orderBy(desc(products.rating));
    else if (sort === "discount") query = query.orderBy(desc(products.oldPrice));
    else query = query.orderBy(desc(products.id));

    const rows = await query;
    const cats = await db.select().from(categories);
    const catMap = new Map(cats.map((c) => [c.id, c]));
    const data = rows.map((r) => ({ ...r, category: r.categoryId ? catMap.get(r.categoryId) : null }));
    return NextResponse.json({ products: data, categories: cats });
  } catch (e) {
    // fallback to static data
    let list = PRODUCTS.map((p, i) => ({ id: i + 1, ...p, category: CATEGORIES.find((c) => c.slug === p.categorySlug) }));
    if (cat) list = list.filter((p) => p.categorySlug === cat);
    if (q) list = list.filter((p) => p.name.includes(q));
    return NextResponse.json({ products: list, categories: CATEGORIES, fallback: true });
  }
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const [row] = await db.insert(products).values({
    name: body.name, slug: body.slug || body.name.replace(/\s+/g, "-") + "-" + Date.now(),
    categoryId: body.categoryId ? Number(body.categoryId) : null,
    brand: body.brand || "متفرقه", price: Number(body.price), oldPrice: body.oldPrice ? Number(body.oldPrice) : null,
    stock: Number(body.stock ?? 10), rating: "4.5", reviewsCount: 0,
    image: body.image || "https://images.pexels.com/photos/7742552/pexels-photo-7742552.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    images: body.images || [], description: body.description || "", specs: body.specs || {},
    isFeatured: !!body.isFeatured, isBestseller: !!body.isBestseller, isNew: !!body.isNew,
  }).returning();
  return NextResponse.json(row, { status: 201 });
}
