"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check, SlidersHorizontal, Tag, X } from "lucide-react";
import type { CategoryData, ProductData } from "@/data/catalog-data";
import { faNum, priceFa } from "@/lib/format";
import { ProductCard } from "@/components/product-card";

const MAX_LIMIT = 20_000_000;

export interface InitialFilters {
  category: string;
  q: string;
  sort: string;
  maxPrice: string;
  onSale: string;
}

function serializeFilters(f: {
  selectedCats: string[];
  q: string;
  sort: string;
  maxPrice: number;
  onlySale: boolean;
}): string {
  const params = new URLSearchParams();
  if (f.selectedCats.length) params.set("category", f.selectedCats.join(","));
  if (f.q.trim()) params.set("q", f.q.trim());
  if (f.sort && f.sort !== "popular") params.set("sort", f.sort);
  if (f.maxPrice < MAX_LIMIT) params.set("maxPrice", String(f.maxPrice));
  if (f.onlySale) params.set("sale", "1");
  return params.toString();
}

function parseInitial(initial: InitialFilters) {
  return {
    selectedCats: initial.category ? initial.category.split(",").filter(Boolean) : [],
    maxPrice:
      initial.maxPrice && Number(initial.maxPrice) > 0
        ? Math.min(MAX_LIMIT, Number(initial.maxPrice))
        : MAX_LIMIT,
    onlySale: initial.onSale === "1",
    q: initial.q || "",
    sort: initial.sort || "popular",
  };
}

export function ShopBrowser({
  products,
  categories,
  initial,
  syncUrl = true,
}: {
  products: ProductData[];
  categories: CategoryData[];
  initial: InitialFilters;
  syncUrl?: boolean;
}) {
  const [selectedCats, setSelectedCats] = useState<string[]>(() =>
    initial.category ? initial.category.split(",").filter(Boolean) : [],
  );
  const [maxPrice, setMaxPrice] = useState<number>(() =>
    initial.maxPrice && Number(initial.maxPrice) > 0 ? Math.min(MAX_LIMIT, Number(initial.maxPrice)) : MAX_LIMIT,
  );
  const [onlySale, setOnlySale] = useState<boolean>(() => initial.onSale === "1");
  const [q, setQ] = useState<string>(() => initial.q || "");
  const [sort, setSort] = useState<string>(() => initial.sort || "popular");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const toggleCat = (slug: string) => {
    setSelectedCats((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
    );
  };

  const activeCount =
    selectedCats.length +
    (maxPrice < MAX_LIMIT ? 1 : 0) +
    (onlySale ? 1 : 0) +
    (q.trim() ? 1 : 0);

  // همگام‌سازی آدرس بدون رفرش (مسیر فعلی حفظ می‌شود تا با basePath هم کار کند)
  const lastWrittenRef = useRef<string | null>(null);
  useEffect(() => {
    if (!syncUrl) return;
    const qs = serializeFilters({ selectedCats, q, sort, maxPrice, onlySale });
    lastWrittenRef.current = qs;
    try {
      const next = `${window.location.pathname}${qs ? `?${qs}` : ""}`;
      if (`${window.location.pathname}${window.location.search}` !== next) {
        window.history.replaceState(null, "", next);
      }
    } catch {}
  }, [selectedCats, maxPrice, onlySale, q, sort, syncUrl]);

  // اگر آدرس از بیرون تغییر کرد (مثلاً کلیک روی دسته در منوی بالا)، فیلترها را به‌روز کن
  const incoming = `${initial.category}|${initial.q}|${initial.sort}|${initial.maxPrice}|${initial.onSale}`;
  useEffect(() => {
    if (!syncUrl) return;
    const parsed = parseInitial(initial);
    const incomingQs = serializeFilters(parsed);
    if (incomingQs === lastWrittenRef.current) return;
    setSelectedCats(parsed.selectedCats);
    setMaxPrice(parsed.maxPrice);
    setOnlySale(parsed.onlySale);
    setQ(parsed.q);
    setSort(parsed.sort);
    lastWrittenRef.current = incomingQs;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [incoming, syncUrl]);

  const filtered = useMemo(() => {
    const query = q.trim();
    const list = products.filter((p) => {
      if (selectedCats.length > 0 && !selectedCats.includes(p.categorySlug)) return false;
      if (p.price > maxPrice) return false;
      if (onlySale && !(p.oldPrice && p.oldPrice > p.price)) return false;
      if (
        query &&
        !(
          p.name.includes(query) ||
          p.subtitle.includes(query) ||
          p.description.includes(query) ||
          p.materials.join(" ").includes(query)
        )
      )
        return false;
      return true;
    });

    switch (sort) {
      case "price-asc":
        return [...list].sort((a, b) => a.price - b.price);
      case "price-desc":
        return [...list].sort((a, b) => b.price - a.price);
      case "newest":
        return [...list].sort((a, b) => b.sku.localeCompare(a.sku));
      case "rating":
        return [...list].sort((a, b) => b.rating - a.rating);
      default:
        return [...list].sort((a, b) => {
          if (a.isBestseller !== b.isBestseller) return a.isBestseller ? -1 : 1;
          return b.reviewsCount - a.reviewsCount;
        });
    }
  }, [products, selectedCats, maxPrice, onlySale, q, sort]);

  const clearAll = () => {
    setSelectedCats([]);
    setMaxPrice(MAX_LIMIT);
    setOnlySale(false);
    setQ("");
    setSort("popular");
  };

  const catCount = (slug: string) => products.filter((p) => p.categorySlug === slug).length;

  const filterContent = (
    <div className="space-y-8">
      {/* دسته‌ها */}
      <div>
        <h3 className="flex items-center justify-between border-b border-ink pb-3 font-serif text-xl font-bold">
          دسته‌بندی
          {selectedCats.length > 0 && (
            <button
              onClick={() => setSelectedCats([])}
              className="font-sans text-[11px] text-clay underline"
            >
              پاک کردن
            </button>
          )}
        </h3>
        <div className="mt-4 space-y-2.5">
          {categories.map((c) => {
            const checked = selectedCats.includes(c.slug);
            return (
              <label
                key={c.slug}
                className="flex cursor-pointer items-center justify-between text-sm"
              >
                <span className="flex items-center gap-2.5">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    onClick={() => toggleCat(c.slug)}
                    className={`flex h-5 w-5 items-center justify-center border border-ink transition-colors ${
                      checked ? "bg-clay text-paper" : "bg-paper"
                    }`}
                  >
                    {checked && <Check className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleCat(c.slug)}
                    className={checked ? "font-bold text-clay" : "text-ink"}
                  >
                    {c.name}
                  </button>
                </span>
                <span className="text-xs text-ink-soft">({faNum(catCount(c.slug))})</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* بازه قیمت */}
      <div>
        <h3 className="border-b border-ink pb-3 font-serif text-xl font-bold">سقف قیمت</h3>
        <div className="mt-4">
          <input
            type="range"
            min={500000}
            max={MAX_LIMIT}
            step={100000}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            aria-label="حداکثر قیمت به تومان"
            className="w-full accent-[#B45032]"
          />
          <div className="mt-3 flex items-center justify-between border border-ink bg-paper px-3 py-2 text-xs font-bold">
            <span>تا سقف:</span>
            <span className="text-clay">{priceFa(maxPrice)} تومان</span>
          </div>
          {maxPrice < MAX_LIMIT && (
            <button
              onClick={() => setMaxPrice(MAX_LIMIT)}
              className="mt-2 text-[11px] font-bold text-sage-deep underline"
            >
              نمایش همه بازه‌های قیمتی
            </button>
          )}
        </div>
      </div>

      {/* تخفیف‌دارها */}
      <div>
        <label className="flex cursor-pointer items-center gap-3 text-sm font-bold">
          <button
            type="button"
            role="checkbox"
            aria-checked={onlySale}
            onClick={() => setOnlySale((v) => !v)}
            className={`flex h-5 w-5 items-center justify-center border border-ink ${
              onlySale ? "bg-clay text-paper" : "bg-paper"
            }`}
          >
            {onlySale && <Check className="h-3.5 w-3.5" />}
          </button>
          <Tag className="h-4 w-4 text-clay" />
          فقط اقلام دارای تخفیف
        </label>
      </div>

      {activeCount > 0 && (
        <button
          onClick={clearAll}
          className="w-full border border-ink bg-ink py-3 text-xs font-bold text-paper transition-colors hover:bg-clay"
        >
          حذف همه فیلترها ({faNum(activeCount)})
        </button>
      )}
    </div>
  );

  return (
    <section className="mx-auto max-w-[1360px] px-5 pt-7 pb-16 md:px-10 md:pt-9">
      {/* چیپ‌های دسته سریع */}
      <div className="mb-8 flex flex-wrap gap-2.5">
        <button
          onClick={() => setSelectedCats([])}
          className={`border border-ink px-4 py-2 text-xs font-bold transition-colors ${
            selectedCats.length === 0 ? "bg-ink text-paper" : "bg-paper hover:bg-paper-2"
          }`}
        >
          همه ({faNum(products.length)})
        </button>
        {categories.map((c) => (
          <button
            key={c.slug}
            onClick={() => setSelectedCats([c.slug])}
            className={`border border-ink px-4 py-2 text-xs font-bold transition-colors ${
              selectedCats.length === 1 && selectedCats[0] === c.slug
                ? "bg-clay text-paper"
                : "bg-paper hover:bg-paper-2"
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* نوار ابزار بالا */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-y border-ink bg-paper-2 px-4 py-3">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setMobileFiltersOpen(true)}
            className="flex items-center gap-2 border border-ink bg-paper px-4 py-2 text-xs font-bold lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            فیلترها {activeCount > 0 && `(${faNum(activeCount)})`}
          </button>
          <p className="text-xs font-medium text-ink-soft">
            نمایش <strong className="text-ink">{faNum(filtered.length)}</strong> کالا از{" "}
            <strong className="text-ink">{faNum(products.length)}</strong> کالا
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label htmlFor="sort-select" className="text-xs text-ink-soft">
            مرتب‌سازی:
          </label>
          <select
            id="sort-select"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="border border-ink bg-paper px-3 py-2 text-xs font-bold outline-none"
          >
            <option value="popular">پرفروش‌ترین‌ها</option>
            <option value="newest">جدیدترین‌ها</option>
            <option value="price-asc">ارزان‌ترین به گران‌ترین</option>
            <option value="price-desc">گران‌ترین به ارزان‌ترین</option>
            <option value="rating">بالاترین امتیاز</option>
          </select>
        </div>
      </div>

      {/* چیپ‌های فیلتر فعال */}
      {(selectedCats.length > 0 || q.trim()) && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {selectedCats.map((slug) => {
            const c = categories.find((c) => c.slug === slug);
            return (
              <button
                key={slug}
                onClick={() => toggleCat(slug)}
                className="flex items-center gap-1.5 border border-ink bg-sage/25 px-3 py-1 text-xs font-bold"
              >
                {c?.name ?? slug}
                <X className="h-3 w-3" />
              </button>
            );
          })}
          {q.trim() && (
            <button
              onClick={() => setQ("")}
              className="flex items-center gap-1.5 border border-ink bg-sage/25 px-3 py-1 text-xs font-bold"
            >
              جستجو: «{q}»
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      )}

      <div className="grid items-start gap-10 lg:grid-cols-12">
        {/* سایدبار فیلتر دسکتاپ */}
        <aside className="hidden border border-ink bg-paper-2/60 p-6 lg:col-span-3 lg:block">
          <div className="mb-6 flex items-center justify-between border-b border-ink pb-3">
            <span className="font-serif text-lg font-bold">فیلتر محصولات</span>
            <SlidersHorizontal className="h-4 w-4 text-clay" />
          </div>
          {filterContent}
        </aside>

        {/* شبکه کارت‌ها */}
        <div className="lg:col-span-9">
          <div className="mb-6 hidden lg:block lg:max-w-sm">
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="جستجو بین این ۲۴ محصول..."
              className="w-full border border-ink bg-paper px-4 py-2.5 text-xs outline-none focus:border-clay"
            />
          </div>
          <div className="mb-6 lg:hidden">
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="جستجو در نام یا جنس محصول..."
              className="w-full border border-ink bg-paper px-4 py-3 text-sm outline-none focus:border-clay"
            />
          </div>

          {filtered.length === 0 ? (
            <div className="border border-ink bg-paper-2 p-14 text-center">
              <h2 className="font-serif text-3xl font-bold">در این قلم‌گنج چیزی پیدا نشد</h2>
              <p className="mt-3 text-sm text-ink-soft">
                محدوده قیمت را بازتر کنید یا فیلترهای دسته‌بندی را بردارید.
              </p>
              <button
                onClick={clearAll}
                className="mt-6 border border-ink bg-clay px-6 py-3 text-xs font-bold text-paper hard-shadow-sm"
              >
                نمایش همه ۲۴ محصول
              </button>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* کشوی فیلتر موبایل */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[110] lg:hidden">
          <div className="absolute inset-0 bg-night/60" onClick={() => setMobileFiltersOpen(false)} />
          <div className="absolute right-0 top-0 bottom-0 w-[86%] max-w-sm overflow-y-auto border-r border-ink bg-paper p-6">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="font-serif text-2xl font-bold">فیلترها</h3>
              <button
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="بستن فیلترها"
                className="flex h-9 w-9 items-center justify-center border border-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {filterContent}
            <button
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-6 w-full border border-ink bg-clay py-3 text-sm font-bold text-paper"
            >
              دیدن {faNum(filtered.length)} محصول
            </button>
          </div>
        </div>
      )}

      {/* راهنمای کوتاه در پایین فروشگاه */}
      <div className="mt-20 grid gap-6 border border-ink bg-paper-2 p-8 sm:grid-cols-3">
        <div>
          <p className="font-serif text-xl font-bold">ارسال رایگان بالای ۳٫۵ میلیون</p>
          <p className="mt-2 text-xs leading-6 text-ink-soft">
            سفارش‌های بالای ۳٬۵۰۰٬۰۰۰ تومان با پست پیشتاز بیمه‌شده رایگان تحویل می‌شوند.
          </p>
        </div>
        <div>
          <p className="font-serif text-xl font-bold">بسته‌بندی مخصوص کالاهای دست‌ساز</p>
          <p className="mt-2 text-xs leading-6 text-ink-soft">
            استفاده از سپر فوم شانه‌ای، کاه پوشال و کاغذ کرم برای رسیدن سالم سرامیک و مس.
          </p>
        </div>
        <div>
          <p className="font-serif text-xl font-bold">لزوم دانستن جزئیات بیشتر؟</p>
          <p className="mt-2 text-xs leading-6 text-ink-soft">
            هر محصول صفحه‌ای با تب مشخصات فنی، نکات مراقبت و دیدگاه خریداران دارد.
            <Link href="/about" className="mr-1 font-bold text-clay underline">
              قصه‌ی ما را بخوانید.
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
