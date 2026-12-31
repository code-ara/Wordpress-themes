import type { Metadata } from "next";
import { Suspense } from "react";
import { StaticShopView } from "@/components/static-shop-view";
import { getCategoriesWithCounts, getFilterOptions } from "@/lib/queries";

export const metadata: Metadata = { title: "فروشگاه" };

export default async function StaticShopPage() {
  const [categories, options] = await Promise.all([
    getCategoriesWithCounts(),
    getFilterOptions(),
  ]);
  return (
    <Suspense fallback={<div className="container-x py-16 text-center text-sm text-stone-500">در حال بارگذاری فروشگاه…</div>}>
      <StaticShopView
        categories={categories}
        sizes={options.sizes}
        colors={options.colors}
        minPrice={options.minPrice}
        maxPrice={options.maxPrice}
      />
    </Suspense>
  );
}
