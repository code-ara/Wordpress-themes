"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useMemo } from "react";
import { CatalogView } from "@/components/CatalogView";
import { filterCatalog } from "@/lib/catalog-filter";
import { parseState } from "@/lib/shop";
import type { CatalogItem, CategoryData } from "@/lib/types";

type Props = {
  items: CatalogItem[];
  categories: CategoryData[];
  bounds: { min: number; max: number };
};

/**
 * نسخه‌ی استاتیک صفحه فروشگاه (GitHub Pages): کل کاتالوگ در زمان build رندر
 * می‌شود و فیلتر، مرتب‌سازی و صفحه‌بندی بر اساس query-string در مرورگر انجام می‌شود.
 */
export function StaticCatalog(props: Props) {
  const brands = useMemo(
    () => Array.from(new Set(props.items.map((i) => i.brand))).sort((a, b) => a.localeCompare(b, "fa")),
    [props.items],
  );

  const initial = parseState(new URLSearchParams(), props.bounds);
  const first = filterCatalog(props.items, initial);

  return (
    <Suspense
      fallback={
        <CatalogView
          state={initial}
          items={first.items}
          total={first.total}
          brands={brands}
          categories={props.categories}
          bounds={props.bounds}
        />
      }
    >
      <Live {...props} brands={brands} />
    </Suspense>
  );
}

function Live({ items, categories, bounds, brands }: Props & { brands: string[] }) {
  const params = useSearchParams();
  const state = useMemo(
    () => parseState(new URLSearchParams(params.toString()), bounds),
    [params, bounds],
  );
  const result = useMemo(() => filterCatalog(items, state), [items, state]);

  return (
    <CatalogView
      state={state}
      items={result.items}
      total={result.total}
      brands={brands}
      categories={categories}
      bounds={bounds}
    />
  );
}
