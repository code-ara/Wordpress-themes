import React, { Suspense } from "react";
import { db } from "@/db";
import { categories, products } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { asc, eq, sql } from "drizzle-orm";
import ShopCatalogClient from "@/components/ShopCatalogClient";

export const dynamic = "force-dynamic";

export default async function ShopPage() {
  await ensureSeeded();

  const categoryRows = await db
    .select({
      id: categories.id,
      name: categories.name,
      slug: categories.slug,
      productCount: sql<number>`count(${products.id})::int`,
    })
    .from(categories)
    .leftJoin(products, eq(products.categoryId, categories.id))
    .groupBy(categories.id)
    .orderBy(asc(categories.sortOrder));

  const brandRows = await db
    .selectDistinct({ brand: products.brand })
    .from(products)
    .orderBy(asc(products.brand));

  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
          در حال آماده‌سازی فروشگاه...
        </div>
      }
    >
      <ShopCatalogClient
        initialCategories={categoryRows}
        initialBrands={brandRows.map((b) => b.brand)}
      />
    </Suspense>
  );
}
