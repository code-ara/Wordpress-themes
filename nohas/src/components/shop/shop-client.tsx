"use client";

import { Suspense, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import type { CategoryData, ProductData } from "@/data/catalog-data";
import { ShopBrowser, type InitialFilters } from "@/components/shop/shop-browser";

const EMPTY: InitialFilters = { category: "", q: "", sort: "", maxPrice: "", onSale: "" };

function ShopWithParams({
  products,
  categories,
}: {
  products: ProductData[];
  categories: CategoryData[];
}) {
  const sp = useSearchParams();
  const initial = useMemo<InitialFilters>(
    () => ({
      category: sp.get("category") ?? "",
      q: sp.get("q") ?? "",
      sort: sp.get("sort") ?? "",
      maxPrice: sp.get("maxPrice") ?? "",
      onSale: sp.get("sale") ?? "",
    }),
    [sp],
  );
  return <ShopBrowser products={products} categories={categories} initial={initial} syncUrl />;
}

/**
 * نسخهٔ اولیه (fallback) بدون پارامترهای آدرس رندر می‌شود تا HTML استاتیک کامل باشد؛
 * پس از هیدریت شدن، فیلترهای موجود در URL اعمال می‌شوند.
 */
export function ShopClient(props: { products: ProductData[]; categories: CategoryData[] }) {
  return (
    <Suspense fallback={<ShopBrowser {...props} initial={EMPTY} syncUrl={false} />}>
      <ShopWithParams {...props} />
    </Suspense>
  );
}
