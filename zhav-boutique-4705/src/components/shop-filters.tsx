"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { IconSearch, IconX } from "@/components/icons";
import { faNum } from "@/lib/utils";

export type FilterCategory = { slug: string; name: string; count: number };

function useParamUpdater() {
  const router = useRouter();
  const params = useSearchParams();
  return (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(patch)) {
      if (value === null || value === "") next.delete(key);
      else next.set(key, value);
    }
    const qs = next.toString();
    router.push(qs ? `/shop?${qs}` : "/shop");
  };
}

export function ShopFilters({ categories }: { categories: FilterCategory[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const update = useParamUpdater();
  const cat = params.get("cat") ?? "";
  const q = params.get("q") ?? "";
  const sale = params.get("sale") === "1";
  const inStock = params.get("stock") === "1";
  const min = params.get("min") ?? "";
  const max = params.get("max") ?? "";
  const [minVal, setMinVal] = useState(min);
  const [maxVal, setMaxVal] = useState(max);
  const [qVal, setQVal] = useState(q);

  const hasFilters = cat || q || sale || inStock || min || max;
  const total = categories.reduce((s, c) => s + c.count, 0);

  const submitSearch = (e: FormEvent) => {
    e.preventDefault();
    update({ q: qVal.trim() || null });
  };

  const submitPrice = (e: FormEvent) => {
    e.preventDefault();
    update({ min: minVal || null, max: maxVal || null });
  };

  return (
    <div className="card divide-y divide-cream-200">
      <div className="p-5">
        <h3 className="mb-3 text-sm font-extrabold">جستجو در فروشگاه</h3>
        <form onSubmit={submitSearch} className="relative">
          <input
            value={qVal}
            onChange={(e) => setQVal(e.target.value)}
            placeholder="نام محصول…"
            className="field pe-10"
            aria-label="جستجو در فروشگاه"
          />
          <button
            type="submit"
            aria-label="جستجو"
            className="absolute end-3 top-1/2 -translate-y-1/2 cursor-pointer text-ink-400 hover:text-blush-600"
          >
            <IconSearch className="h-4.5 w-4.5" />
          </button>
        </form>
      </div>

      <div className="p-5">
        <h3 className="mb-3 text-sm font-extrabold">دسته‌بندی محصولات</h3>
        <ul className="space-y-1">
          <li>
            <button
              type="button"
              onClick={() => update({ cat: null })}
              className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors ${
                !cat ? "bg-blush-50 font-bold text-blush-700" : "text-ink-700 hover:bg-cream-100"
              }`}
            >
              همه محصولات
              <span className="text-xs text-ink-400">{faNum(total)}</span>
            </button>
          </li>
          {categories.map((c) => (
            <li key={c.slug}>
              <button
                type="button"
                onClick={() => update({ cat: c.slug })}
                className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors ${
                  cat === c.slug
                    ? "bg-blush-50 font-bold text-blush-700"
                    : "text-ink-700 hover:bg-cream-100"
                }`}
              >
                {c.name}
                <span className="text-xs text-ink-400">{faNum(c.count)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-3 p-5">
        <h3 className="text-sm font-extrabold">فیلترها</h3>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-700">
          <input
            type="checkbox"
            checked={sale}
            onChange={(e) => update({ sale: e.target.checked ? "1" : null })}
            className="h-4.5 w-4.5 accent-blush-600"
          />
          فقط کالاهای تخفیف‌دار
        </label>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-700">
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => update({ stock: e.target.checked ? "1" : null })}
            className="h-4.5 w-4.5 accent-blush-600"
          />
          فقط کالاهای موجود
        </label>
      </div>

      <div className="p-5">
        <h3 className="mb-3 text-sm font-extrabold">محدوده قیمت (تومان)</h3>
        <form onSubmit={submitPrice} className="space-y-2.5">
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={0}
              value={minVal}
              onChange={(e) => setMinVal(e.target.value)}
              placeholder="از"
              className="field px-3 py-2 text-sm"
              aria-label="حداقل قیمت"
            />
            <span className="text-ink-400">—</span>
            <input
              type="number"
              min={0}
              value={maxVal}
              onChange={(e) => setMaxVal(e.target.value)}
              placeholder="تا"
              className="field px-3 py-2 text-sm"
              aria-label="حداکثر قیمت"
            />
          </div>
          <button type="submit" className="btn-outline w-full py-2 text-xs">
            اعمال محدوده قیمت
          </button>
        </form>
      </div>

      {hasFilters && (
        <div className="p-5">
          <button
            type="button"
            onClick={() => {
              setQVal("");
              setMinVal("");
              setMaxVal("");
              router.push("/shop");
            }}
            className="flex w-full cursor-pointer items-center justify-center gap-1.5 text-sm font-bold text-blush-600 hover:text-blush-700"
          >
            <IconX className="h-4 w-4" />
            حذف همه فیلترها
          </button>
        </div>
      )}
    </div>
  );
}

export function SortSelect() {
  const params = useSearchParams();
  const update = useParamUpdater();
  return (
    <select
      value={params.get("sort") ?? "new"}
      onChange={(e) => update({ sort: e.target.value === "new" ? null : e.target.value })}
      aria-label="مرتب‌سازی محصولات"
      className="field w-auto cursor-pointer py-2.5 pe-9 text-sm font-semibold"
    >
      <option value="new">جدیدترین</option>
      <option value="popular">پرفروش‌ترین</option>
      <option value="rating">بیشترین امتیاز</option>
      <option value="cheap">ارزان‌ترین</option>
      <option value="expensive">گران‌ترین</option>
    </select>
  );
}