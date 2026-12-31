"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { ProductCard } from "@/components/ProductCard";
import {
  ChevronLeft,
  CloseIcon,
  FilterIcon,
  GridIcon,
  RowsIcon,
  SearchIcon,
} from "@/components/Icons";
import type { ProductData } from "@/lib/types";
import { formatNumber, formatPrice } from "@/lib/utils";

export type SortKey =
  | "newest"
  | "bestselling"
  | "cheapest"
  | "expensive"
  | "popular"
  | "discount";

export type ShopParams = {
  q: string;
  category: string;
  brands: string[];
  tags: string[];
  min: string;
  max: string;
  sort: SortKey;
  inStock: boolean;
  page: number;
};

const sortOptions = [
  { value: "bestselling", label: "پرفروش‌ترین" },
  { value: "newest", label: "جدیدترین" },
  { value: "cheapest", label: "ارزان‌ترین" },
  { value: "expensive", label: "گران‌ترین" },
  { value: "popular", label: "محبوب‌ترین" },
  { value: "discount", label: "بیشترین تخفیف" },
];

const pricePresets = [
  { label: "زیر ۳۰۰ هزار تومان", min: "", max: "300000" },
  { label: "۳۰۰ تا ۸۰۰ هزار", min: "300000", max: "800000" },
  { label: "۸۰۰ هزار تا ۲ میلیون", min: "800000", max: "2000000" },
  { label: "بالای ۲ میلیون تومان", min: "2000000", max: "" },
];

export function ShopView({
  products,
  params,
  total,
  pages,
  categories,
  brands,
  tags,
  bounds,
}: {
  products: ProductData[];
  params: ShopParams;
  total: number;
  pages: number;
  categories: { name: string; slug: string }[];
  brands: string[];
  tags: string[];
  bounds: { min: number; max: number };
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [view, setView] = useState<"grid" | "row">("grid");
  const [mobileFilters, setMobileFilters] = useState(false);
  const [localMin, setLocalMin] = useState(params.min);
  const [localMax, setLocalMax] = useState(params.max);

  useEffect(() => {
    setLocalMin(params.min);
    setLocalMax(params.max);
  }, [params.min, params.max]);

  const buildQuery = useMemo(
    () => (next: Partial<ShopParams>) => {
      const merged = { ...params, ...next };
      const search = new URLSearchParams();
      if (merged.q) search.set("q", merged.q);
      if (merged.category && merged.category !== "all") search.set("category", merged.category);
      merged.brands.forEach((brand) => search.append("brand", brand));
      merged.tags.forEach((tag) => search.append("tag", tag));
      if (merged.min) search.set("min", merged.min);
      if (merged.max) search.set("max", merged.max);
      if (merged.sort && merged.sort !== "bestselling") search.set("sort", merged.sort);
      if (merged.inStock) search.set("inStock", "1");
      const page = next.page !== undefined ? next.page : merged.page;
      if (page > 1) search.set("page", String(page));
      const query = search.toString();
      return query ? `${pathname}?${query}` : pathname;
    },
    [params, pathname],
  );

  const navigate = (next: Partial<ShopParams>) => {
    router.push(buildQuery(next));
  };

  const toggleBrand = (brand: string) => {
    const has = params.brands.includes(brand);
    navigate({
      brands: has ? params.brands.filter((row) => row !== brand) : [...params.brands, brand],
      page: 1,
    });
  };

  const toggleTag = (tag: string) => {
    const has = params.tags.includes(tag);
    navigate({
      tags: has ? params.tags.filter((row) => row !== tag) : [...params.tags, tag],
      page: 1,
    });
  };

  const activeFilterCount =
    params.brands.length +
    params.tags.length +
    (params.min || params.max ? 1 : 0) +
    (params.inStock ? 1 : 0) +
    (params.category && params.category !== "all" ? 1 : 0) +
    (params.q ? 1 : 0);

  const categoryName = categories.find((row) => row.slug === params.category)?.name;

  const filterPanel = (
    <div className="space-y-6">
      <div>
        <h3 className="text-[13px] font-extrabold text-plum-950">جستجو در نتایج</h3>
        <form
          className="relative mt-3"
          onSubmit={(event) => {
            event.preventDefault();
            const value = new FormData(event.currentTarget).get("q")?.toString() ?? "";
            navigate({ q: value, page: 1 });
          }}
        >
          <SearchIcon className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-plum-400" />
          <input
            name="q"
            defaultValue={params.q}
            placeholder="نام محصول یا برند…"
            className="field h-10 rounded-xl pr-9 text-[12.5px]"
          />
        </form>
      </div>

      <div>
        <h3 className="text-[13px] font-extrabold text-plum-950">دسته‌بندی</h3>
        <div className="mt-3 space-y-1">
          <button
            type="button"
            onClick={() => navigate({ category: "all", page: 1 })}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-[12.5px] font-semibold transition ${
              !params.category || params.category === "all"
                ? "bg-brand-50 text-brand-700"
                : "text-plum-600 hover:bg-cream-100"
            }`}
          >
            همه محصولات
            <span className="text-[11px] text-plum-400">{formatNumber(total)}</span>
          </button>
          {categories.map((category) => (
            <button
              key={category.slug}
              type="button"
              onClick={() => navigate({ category: category.slug, page: 1 })}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-[12.5px] font-semibold transition ${
                params.category === category.slug
                  ? "bg-brand-50 text-brand-700"
                  : "text-plum-600 hover:bg-cream-100"
              }`}
            >
              {category.name}
              <ChevronLeft className="size-3.5 -rotate-180 opacity-40" />
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-[13px] font-extrabold text-plum-950">برند</h3>
        <div className="mt-3 max-h-56 space-y-1.5 overflow-y-auto pe-1">
          {brands.map((brand) => (
            <label
              key={brand}
              className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-[12.5px] text-plum-700 transition hover:bg-cream-100"
            >
              <input
                type="checkbox"
                checked={params.brands.includes(brand)}
                onChange={() => toggleBrand(brand)}
                className="size-4 shrink-0 accent-brand-600"
              />
              {brand}
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-[13px] font-extrabold text-plum-950">بازه قیمت (تومان)</h3>
        <div className="mt-3 flex items-center gap-2">
          <input
            value={localMin}
            onChange={(event) => setLocalMin(event.target.value.replace(/[^\d]/g, ""))}
            onBlur={() => navigate({ min: localMin, page: 1 })}
            onKeyDown={(event) => event.key === "Enter" && navigate({ min: localMin, page: 1 })}
            inputMode="numeric"
            placeholder="از"
            className="field h-10 rounded-xl text-[12px]"
          />
          <span className="text-plum-300">—</span>
          <input
            value={localMax}
            onChange={(event) => setLocalMax(event.target.value.replace(/[^\d]/g, ""))}
            onBlur={() => navigate({ max: localMax, page: 1 })}
            onKeyDown={(event) => event.key === "Enter" && navigate({ max: localMax, page: 1 })}
            inputMode="numeric"
            placeholder="تا"
            className="field h-10 rounded-xl text-[12px]"
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {pricePresets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => navigate({ min: preset.min, max: preset.max, page: 1 })}
              className={`chip border transition ${
                params.min === preset.min && params.max === preset.max
                  ? "border-brand-300 bg-brand-50 text-brand-700"
                  : "border-plum-200 bg-white text-plum-600 hover:border-brand-300"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-[11px] text-plum-400">
          ارزان‌ترین: {formatPrice(bounds.min)} — گران‌ترین: {formatPrice(bounds.max)} تومان
        </p>
      </div>

      <div>
        <h3 className="text-[13px] font-extrabold text-plum-950">ویژگی‌ها</h3>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => toggleTag(tag)}
              className={`chip border transition ${
                params.tags.includes(tag)
                  ? "border-brand-300 bg-brand-50 text-brand-700"
                  : "border-plum-200 bg-white text-plum-600 hover:border-brand-300"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      <label className="flex cursor-pointer items-center justify-between rounded-2xl bg-cream-100 px-4 py-3">
        <span className="text-[12.5px] font-bold text-plum-800">فقط کالاهای موجود</span>
        <input
          type="checkbox"
          checked={params.inStock}
          onChange={(event) => navigate({ inStock: event.target.checked, page: 1 })}
          className="size-4.5 accent-brand-600"
        />
      </label>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={() =>
            router.push(params.q ? `${pathname}?q=${encodeURIComponent(params.q)}` : pathname)
          }
          className="btn h-10 w-full border border-plum-200 bg-white text-[12.5px] text-plum-700 hover:border-rose-300 hover:text-rose-600"
        >
          <CloseIcon className="size-4" />
          پاک کردن فیلترها ({activeFilterCount.toLocaleString("fa-IR")})
        </button>
      )}
    </div>
  );

  return (
    <div className="container-x py-8">
      <nav className="flex items-center gap-2 text-[12px] text-plum-500">
        <Link href="/" className="hover:text-brand-600">
          خانه
        </Link>
        <ChevronLeft className="size-3.5 -rotate-180 opacity-50" />
        <span className="font-bold text-plum-800">{categoryName ?? "فروشگاه"}</span>
        {params.q && (
          <>
            <ChevronLeft className="size-3.5 -rotate-180 opacity-50" />
            <span>نتایج «{params.q}»</span>
          </>
        )}
      </nav>

      <header className="mt-4 flex flex-wrap items-end justify-between gap-4 border-b border-plum-100 pb-6">
        <div>
          <h1 className="text-[clamp(1.4rem,3vw,2rem)] font-black text-plum-950">
            {categoryName ? `فروشگاه ${categoryName}` : "فروشگاه رُژان بیوتی"}
          </h1>
          <p className="mt-1.5 text-[13px] text-plum-500">
            {formatNumber(total)} محصول یافت شد
            {params.q ? ` برای «${params.q}»` : ""}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileFilters(true)}
            className="btn btn-ghost h-11 gap-2 px-4 text-[13px] lg:hidden"
          >
            <FilterIcon className="size-4.5" />
            فیلترها
            {activeFilterCount > 0 && (
              <span className="grid size-5 place-items-center rounded-full bg-brand-600 text-[10px] font-bold text-white">
                {activeFilterCount.toLocaleString("fa-IR")}
              </span>
            )}
          </button>

          <div className="relative">
            <select
              value={params.sort}
              onChange={(event) => navigate({ sort: event.target.value as SortKey, page: 1 })}
              className="field h-11 w-44 cursor-pointer appearance-none rounded-xl pe-9 text-[12.5px] font-semibold"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  مرتب‌سازی: {option.label}
                </option>
              ))}
            </select>
            <ChevronLeft className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 rotate-90 text-plum-400" />
          </div>

          <div className="hidden items-center gap-1 rounded-xl border border-plum-200 bg-white p-1 sm:flex">
            <button
              type="button"
              onClick={() => setView("grid")}
              aria-label="نمایش شبکه‌ای"
              className={`btn size-9 ${view === "grid" ? "bg-brand-50 text-brand-700" : "text-plum-400"}`}
            >
              <GridIcon className="size-4.5" />
            </button>
            <button
              type="button"
              onClick={() => setView("row")}
              aria-label="نمایش فهرستی"
              className={`btn size-9 ${view === "row" ? "bg-brand-50 text-brand-700" : "text-plum-400"}`}
            >
              <RowsIcon className="size-4.5" />
            </button>
          </div>
        </div>
      </header>

      <div className="mt-7 grid gap-7 lg:grid-cols-[17rem_1fr]">
        <aside className="hidden lg:block">
          <div className="card sticky top-36 max-h-[calc(100vh-11rem)] overflow-y-auto p-5">
            {filterPanel}
          </div>
        </aside>

        <div>
          {(params.brands.length > 0 || params.tags.length > 0 || params.min || params.max) && (
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <span className="text-[12px] font-bold text-plum-500">فیلترهای فعال:</span>
              {params.brands.map((brand) => (
                <button key={brand} type="button" onClick={() => toggleBrand(brand)} className="chip bg-brand-50 text-brand-700">
                  {brand}
                  <CloseIcon className="size-3" />
                </button>
              ))}
              {params.tags.map((tag) => (
                <button key={tag} type="button" onClick={() => toggleTag(tag)} className="chip bg-plum-100 text-plum-700">
                  {tag}
                  <CloseIcon className="size-3" />
                </button>
              ))}
              {(params.min || params.max) && (
                <button
                  type="button"
                  onClick={() => navigate({ min: "", max: "", page: 1 })}
                  className="chip bg-plum-100 text-plum-700"
                >
                  {params.min ? `${formatPrice(Number(params.min))} تا ` : "از ابتدا تا "}
                  {params.max ? formatPrice(Number(params.max)) : "بدون سقف"}
                  <CloseIcon className="size-3" />
                </button>
              )}
            </div>
          )}

          {products.length === 0 ? (
            <div className="card flex flex-col items-center justify-center gap-4 px-6 py-20 text-center">
              <span className="grid size-16 place-items-center rounded-full bg-cream-200 text-plum-400">
                <SearchIcon className="size-7" />
              </span>
              <div>
                <p className="text-base font-extrabold text-plum-900">محصولی پیدا نشد</p>
                <p className="mt-1 text-[13px] text-plum-500">
                  فیلترها را تغییر دهید یا عبارت دیگری جستجو کنید.
                </p>
              </div>
              <Link href="/shop" className="btn btn-primary h-11 px-6 text-[13px]">
                مشاهده همه محصولات
              </Link>
            </div>
          ) : view === "grid" ? (
            <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">
              {products.map((product, index) => (
                <ProductCard key={product.slug} product={product} priority={index < 2} />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {products.map((product) => (
                <ProductCard key={product.slug} product={product} variant="row" />
              ))}
            </div>
          )}

          {pages > 1 && (
            <nav className="mt-10 flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={params.page <= 1}
                onClick={() => navigate({ page: params.page - 1 })}
                className="btn btn-ghost h-11 px-4 text-[13px]"
              >
                قبلی
              </button>
              {Array.from({ length: pages }).map((_, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => navigate({ page: index + 1 })}
                  className={`btn size-11 text-[13px] ${
                    params.page === index + 1
                      ? "btn-primary text-white"
                      : "border border-plum-200 bg-white text-plum-600 hover:border-brand-300"
                  }`}
                >
                  {(index + 1).toLocaleString("fa-IR")}
                </button>
              ))}
              <button
                type="button"
                disabled={params.page >= pages}
                onClick={() => navigate({ page: params.page + 1 })}
                className="btn btn-ghost h-11 px-4 text-[13px]"
              >
                بعدی
              </button>
            </nav>
          )}
        </div>
      </div>

      {mobileFilters && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div className="absolute inset-0 bg-plum-950/45" onClick={() => setMobileFilters(false)} />
          <div className="animate-fade-up absolute inset-x-0 bottom-0 max-h-[86vh] overflow-y-auto rounded-t-[2rem] bg-cream-50 p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-extrabold text-plum-950">فیلترها</h2>
              <button
                type="button"
                onClick={() => setMobileFilters(false)}
                className="btn size-9 border border-plum-200 bg-white"
                aria-label="بستن"
              >
                <CloseIcon className="size-4.5" />
              </button>
            </div>
            {filterPanel}
            <button
              type="button"
              onClick={() => setMobileFilters(false)}
              className="btn btn-primary mt-6 h-12 w-full text-sm"
            >
              مشاهده {formatNumber(total)} محصول
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
