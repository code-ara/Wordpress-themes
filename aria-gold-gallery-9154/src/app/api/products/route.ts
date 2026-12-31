import { NextResponse } from "next/server";
import { db } from "@/db";
import { products } from "@/db/schema";
import { SEED_PRODUCTS, calcGoldPrice } from "@/lib/shop";

async function ensureSeeded() {
  const existing = await db.select().from(products).limit(1);
  if (existing.length > 0) return;
  const rows = SEED_PRODUCTS.map((p) => {
    const { total } = calcGoldPrice(p.weight, p.makingCharge);
    return {
      name: p.name,
      category: p.category,
      karat: p.karat,
      weight: p.weight,
      makingCharge: p.makingCharge,
      price: total,
      oldPrice: p.oldPriceFactor ? Math.round((total * p.oldPriceFactor) / 1000) * 1000 : null,
      image: p.image,
      description: p.description,
      stock: p.stock,
      featured: p.featured,
      rating: p.rating,
    };
  });
  await db.insert(products).values(rows);
}

export async function GET() {
  try {
    await ensureSeeded();
    const all = await db.select().from(products).orderBy(products.id);
    return NextResponse.json(all);
  } catch (err) {
    console.error("products error", err);
    return NextResponse.json({ error: "خطا در دریافت محصولات" }, { status: 500 });
  }
}
