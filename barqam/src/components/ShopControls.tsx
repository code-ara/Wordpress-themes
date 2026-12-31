"use client";

import { useRouter, usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { CATEGORY_ICONS, CloseIcon, FilterIcon, GridIcon, ListIcon } from "@/components/icons";
import { cn, formatNumber } from "@/lib/format";
import type { CategoryData } from "@/lib/types";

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

export function parseState(sp: URLSearchParams, bounds: { min: number; max: number }): ShopState {
  return {
    q: sp.get("q") ?? "",
    category: sp.get("category") ?? "all",
    brands: (sp.get("brand") ?? "").split(",").filter(Boolean),
    min: Number(sp.get("min") ?? 0) || 0,
    max: Number(sp.get("max") ?? 0) || 0,
    inStock: sp.get("inStock") === "1",
    isNew: sp.get("isNew") === "1",
    sort: sp.get("sort") ?? "popular",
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

function usePush() {
  const router = useRouter();
  const pathname = usePathname();
  return (next: ShopState) => router.push(`${pathname}${buildQuery(next)}`, { scroll: false });
}

export function Filters({
  categories,
  brands,
  bounds,
  state,
  onMobileClose,
}: {
  categories: CategoryData[];
  brands: string[];
  bounds: { min: number; max: number };
  state: ShopState;
  onMobileClose?: () => void;
}) {
  const push = usePush();
  const [min, setMin] = useState(state.min);
  const [max, setMax] = useState(state.max || bounds.max);

  useEffect(() => {
    setMin(state.min);
    setMax(state.max || bounds.max);
  }, [state.min, state.max, bounds.max]);

  const update = (patch: Partial<ShopState>) => push({ ...state, ...patch, page: 1 });
  const applyPrice = (nextMin: number, nextMax: number) =>
    update({ min: nextMin > 0 ? nextMin : 0, max: nextMax >= bounds.max ? 0 : nextMax });

  const toggleBrand = (brand: string) => {
    const next = state.brands.includes(brand)
      ? state.brands.filter((b) => b !== brand)
      : [...state.brands, brand];
    update({ brands: next });
  };

  const activeCount =
    (state.category !== "all" ? 1 : 0) +
    state.brands.length +
    (state.inStock ? 1 : 0) +
    (state.isNew ? 1 : 0) +
    (state.min > 0 || state.max > 0 ? 1 : 0);

  return (
    <div className="space-y-3">
      <div className="card-soft p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-[14px] font-extrabold text-ink">
            <FilterIcon className="h-4 w-4 text-brand-600" />
            فیلترها
            {activeCount > 0 && (
              <span className="chip bg-brand-50 text-brand-700">
                {activeCount.toLocaleString("fa-IR")}
              </span>
            )}
          </h2>
          {activeCount > 0 && (
            <button
              type="button"
              onClick={() =>
                push({
                  ...state,
                  category: "all",
                  brands: [],
                  min: 0,
                  max: bounds.max,
                  inStock: false,
                  isNew: false,
                  page: 1,
                })
              }
              className="text-[11.5px] font-semibold text-rose-600 hover:underline"
            >
              حذف همه فیلترها
            </button>
          )}
          {onMobileClose && (
            <button
              type="button"
              onClick={onMobileClose}
              className="grid h-8 w-8 place-items-center rounded-lg text-ink-soft lg:hidden"
              aria-label="بستن فیلترها"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="relative">
          <input
            type="search"
            defaultValue={state.q}
            key={state.q}
            onBlur={(e) => {
              if (e.target.value !== state.q) update({ q: e.target.value });
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                const value = (e.target as HTMLInputElement).value;
                if (value !== state.q) update({ q: value });
              }
            }}
            placeholder="جستجو در نتایج…"
            className="field h-10 text-[13px]"
            aria-label="جستجو در نتایج"
          />
        </div>
      </div>

      <div className="card-soft p-4">
        <h3 className="mb-3 text-[13px] font-extrabold text-ink">دسته‌بندی</h3>
        <ul className="space-y-1">
          <li>
            <button
              type="button"
              onClick={() => update({ category: "all" })}
              className={cn(
                "flex w-full items-center justify-between rounded-xl px-3 py-2 text-[12.5px] font-semibold transition",
                state.category === "all"
                  ? "bg-brand-700 text-sand-50"
                  : "text-ink-soft hover:bg-sand-100",
              )}
            >
              همه محصولات
            </button>
          </li>
          {categories.map((c) => {
            const Icon = CATEGORY_ICONS[c.icon] ?? CATEGORY_ICONS.box;
            const active = state.category === c.slug;
            return (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => update({ category: c.slug })}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[12.5px] font-semibold transition",
                    active
                      ? "bg-brand-700 text-sand-50"
                      : "text-ink-soft hover:bg-sand-100",
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="flex-1 text-right">{c.name}</span>
                  <span className={cn("text-[11px]", active ? "text-accent-200" : "text-ink-soft/60")}>
                    {formatNumber(c.count)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="card-soft p-4">
        <h3 className="mb-3 text-[13px] font-extrabold text-ink">محدوده قیمت (تومان)</h3>
        <div className="mb-3">
          <input
            type="range"
            min={0}
            max={bounds.max}
            step={1_000_000}
            value={Math.min(max, bounds.max)}
            onChange={(e) => setMax(Number(e.target.value))}
            onMouseUp={() => applyPrice(min, max)}
            onTouchEnd={() => applyPrice(min, max)}
            className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-sand-200 accent-brand-600"
            aria-label="حداکثر قیمت"
          />
        </div>
        <div className="flex items-center gap-2">
          <input
            type="number"
            value={min || ""}
            placeholder={String(bounds.min)}
            onChange={(e) => setMin(Number(e.target.value))}
            onBlur={() => applyPrice(min, max)}
            className="field h-9 text-[12px] tabular-nums"
            aria-label="حداقل قیمت"
          />
          <span className="text-ink-soft/60">—</span>
          <input
            type="number"
            value={max >= bounds.max ? "" : max}
            placeholder={String(bounds.max)}
            onChange={(e) => setMax(Number(e.target.value))}
            onBlur={() => applyPrice(min, max)}
            className="field h-9 text-[12px] tabular-nums"
            aria-label="حداکثر قیمت"
          />
        </div>
        <button
          type="button"
          onClick={() => applyPrice(min, max)}
          className="btn btn-ghost mt-3 h-9 w-full text-[12px]"
        >
          اعمال محدوده قیمت
        </button>
      </div>

      <div className="card-soft p-4">
        <h3 className="mb-3 text-[13px] font-extrabold text-ink">برند</h3>
        <ul className="max-h-64 space-y-1.5 overflow-y-auto pl-1">
          {brands.map((b) => {
            const checked = state.brands.includes(b);
            return (
              <li key={b}>
                <label className="flex cursor-pointer items-center gap-2.5 rounded-lg px-1.5 py-1 text-[12.5px] text-ink-soft transition hover:bg-sand-50">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleBrand(b)}
                    className="h-4 w-4 rounded border-sand-300 accent-brand-700"
                  />
                  <span className={cn("font-semibold", checked && "text-brand-800")}>{b}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="card-soft space-y-2.5 p-4">
        <h3 className="text-[13px] font-extrabold text-ink">سایر گزینه‌ها</h3>
        <label className="flex cursor-pointer items-center gap-2.5 text-[12.5px] font-semibold text-ink-soft">
          <input
            type="checkbox"
            checked={state.inStock}
            onChange={(e) => update({ inStock: e.target.checked })}
            className="h-4 w-4 rounded border-sand-300 accent-brand-700"
          />
          فقط کالاهای موجود
        </label>
        <label className="flex cursor-pointer items-center gap-2.5 text-[12.5px] font-semibold text-ink-soft">
          <input
            type="checkbox"
            checked={state.isNew}
            onChange={(e) => update({ isNew: e.target.checked })}
            className="h-4 w-4 rounded border-sand-300 accent-brand-700"
          />
          محصولات جدید
        </label>
      </div>
    </div>
  );
}

export function Toolbar({
  state,
  total,
}: {
  state: ShopState;
  total: number;
}) {
  const push = usePush();
  const chips = useMemo(() => {
    const list: { label: string; clear: Partial<ShopState> }[] = [];
    if (state.q) list.push({ label: `جستجو: ${state.q}`, clear: { q: "" } });
    if (state.min > 0)
      list.push({ label: `از ${formatNumber(state.min)}`, clear: { min: 0 } });
    if (state.max > 0)
      list.push({ label: `تا ${formatNumber(state.max)}`, clear: { max: 0 } });
    state.brands.forEach((b) =>
      list.push({ label: b, clear: { brands: state.brands.filter((x) => x !== b) } }),
    );
    if (state.inStock) list.push({ label: "فقط موجود", clear: { inStock: false } });
    if (state.isNew) list.push({ label: "محصولات جدید", clear: { isNew: false } });
    return list;
  }, [state]);

  return (
    <div className="mb-4">
      <div className="card-soft flex flex-wrap items-center gap-3 p-3">
        <p className="text-[12.5px] text-ink-soft">
          <span className="font-extrabold text-ink">{formatNumber(total)}</span> کالا یافت شد
          {state.q && <span> برای «{state.q}»</span>}
        </p>

        <div className="mr-auto flex items-center gap-2">
          <label className="flex items-center gap-2 text-[12px] font-semibold text-ink-soft">
            مرتب‌سازی
            <select
              value={state.sort}
              onChange={(e) => push({ ...state, sort: e.target.value, page: 1 })}
              className="field h-9 w-40 text-[12px]"
              aria-label="مرتب‌سازی نتایج"
            >
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>

          <div className="hidden items-center gap-1 rounded-xl bg-sand-100 p-1 sm:flex">
            <button
              type="button"
              onClick={() => push({ ...state, view: "grid", page: 1 })}
              className={cn(
                "grid h-8 w-8 place-items-center rounded-lg transition",
                state.view === "grid" ? "bg-white text-brand-700 shadow-sm" : "text-ink-soft",
              )}
              aria-label="نمایش شبکه‌ای"
            >
              <GridIcon className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => push({ ...state, view: "list", page: 1 })}
              className={cn(
                "grid h-8 w-8 place-items-center rounded-lg transition",
                state.view === "list" ? "bg-white text-brand-700 shadow-sm" : "text-ink-soft",
              )}
              aria-label="نمایش فهرستی"
            >
              <ListIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {chips.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {chips.map((c) => (
            <button
              key={c.label}
              type="button"
              onClick={() => push({ ...state, ...c.clear, page: 1 })}
              className="chip bg-brand-50 text-brand-800 ring-1 ring-brand-100 transition hover:bg-brand-100"
            >
              {c.label}
              <CloseIcon className="h-3 w-3" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function MobileFilterButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="btn btn-ghost h-10 gap-2 px-4 text-[13px] lg:hidden"
    >
      <FilterIcon className="h-4 w-4" />
      فیلترها
    </button>
  );
}
