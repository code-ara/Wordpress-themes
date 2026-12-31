import { pageSizeFor, type ShopState } from "@/lib/shop";
import type { CatalogItem } from "@/lib/types";

/**
 * همان منطق queryProducts در src/lib/queries.ts، اما روی آرایه در حافظه.
 * در خروجی استاتیک (GitHub Pages) فیلترها داخل مرورگر اجرا می‌شوند.
 */
export function filterCatalog(items: CatalogItem[], state: ShopState) {
  const q = state.q.trim().toLowerCase();

  let list = items.filter((p) => {
    if (q) {
      const haystack = [p.name, p.brand, p.shortDescription ?? "", p.sku].join(" ").toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    if (state.category !== "all" && p.categorySlug !== state.category) return false;
    if (state.brands.length && !state.brands.includes(p.brand)) return false;
    if (state.min > 0 && p.price < state.min) return false;
    if (state.max > 0 && p.price > state.max) return false;
    if (state.inStock && p.stock < 1) return false;
    if (state.isNew && !p.isNew) return false;
    return true;
  });

  const by: Record<string, (a: CatalogItem, b: CatalogItem) => number> = {
    popular: (a, b) => b.soldCount - a.soldCount,
    newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
    cheapest: (a, b) => a.price - b.price,
    expensive: (a, b) => b.price - a.price,
    rating: (a, b) => b.rating - a.rating,
    discount: (a, b) => (b.oldPrice ?? 0) - b.price - ((a.oldPrice ?? 0) - a.price),
  };
  const compare = by[state.sort] ?? by.popular;
  list = [...list].sort((a, b) => compare(a, b) || b.id - a.id);

  const pageSize = pageSizeFor(state);
  const start = (state.page - 1) * pageSize;
  return { items: list.slice(start, start + pageSize), total: list.length };
}
