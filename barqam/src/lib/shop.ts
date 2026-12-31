export type ShopState = {
  q: string;
  category: string;
  brands: string[];
  min: number;
  max: number;
  inStock: boolean;
  isNew: boolean;
  sort: string;
  view: "grid" | "list";
  page: number;
};

export const SORTS = [
  { value: "popular", label: "محبوب‌ترین" },
  { value: "newest", label: "جدیدترین" },
  { value: "cheapest", label: "ارزان‌ترین" },
  { value: "expensive", label: "گران‌ترین" },
  { value: "rating", label: "بیشترین امتیاز" },
  { value: "discount", label: "بیشترین تخفیف" },
];

export function parseState(
  sp: URLSearchParams,
  bounds: { min: number; max: number },
): ShopState {
  const sort = sp.get("sort") ?? "popular";
  return {
    q: sp.get("q") ?? "",
    category: sp.get("category") ?? "all",
    brands: (sp.get("brand") ?? "").split(",").filter(Boolean),
    min: Number(sp.get("min") ?? 0) || 0,
    max: Number(sp.get("max") ?? 0) || 0,
    inStock: sp.get("inStock") === "1",
    isNew: sp.get("isNew") === "1",
    sort: SORTS.some((s) => s.value === sort) ? sort : "popular",
    view: sp.get("view") === "list" ? "list" : "grid",
    page: Math.max(1, Number(sp.get("page") ?? 1) || 1),
  };
}

export function buildQuery(state: ShopState): string {
  const sp = new URLSearchParams();
  if (state.q) sp.set("q", state.q);
  if (state.category && state.category !== "all") sp.set("category", state.category);
  if (state.brands.length) sp.set("brand", state.brands.join(","));
  if (state.min > 0) sp.set("min", String(state.min));
  if (state.max > 0) sp.set("max", String(state.max));
  if (state.inStock) sp.set("inStock", "1");
  if (state.isNew) sp.set("isNew", "1");
  if (state.sort && state.sort !== "popular") sp.set("sort", state.sort);
  if (state.view === "list") sp.set("view", "list");
  if (state.page > 1) sp.set("page", String(state.page));
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
}

export function searchParamsToURL(
  searchParams: Record<string, string | string[] | undefined>,
): URLSearchParams {
  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) {
      sp.set(key, value.join(","));
    } else {
      sp.set(key, value);
    }
  }
  return sp;
}

export function pageSizeFor(state: Pick<ShopState, "view">): number {
  return state.view === "list" ? 10 : 12;
}
