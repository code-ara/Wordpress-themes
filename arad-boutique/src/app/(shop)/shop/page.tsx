import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight, PackageSearch, SlidersHorizontal, X } from "lucide-react";
import { ProductGrid } from "@/components/product-card";
import { SortSelect } from "@/components/sort-select";
import { PageHeader, type Crumb } from "@/components/ui";
import { formatNumber, toEnDigits, toFaDigits } from "@/lib/format";
import { getCategoriesWithCounts, getFilterOptions, getShopProducts, type ShopFilters } from "@/lib/queries";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "فروشگاه" };

type SP = Record<string, string | string[] | undefined>;

const SORT_KEYS = ["latest", "popular", "rating", "price-asc", "price-desc"];

export default async function ShopPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const one = (k: string) => {
    const v = sp[k];
    return (Array.isArray(v) ? v[0] : v)?.trim() || undefined;
  };
  const many = (k: string) => {
    const v = sp[k];
    return (Array.isArray(v) ? v : v ? [v] : []).map((x) => x.trim()).filter(Boolean);
  };
  const num = (k: string) => {
    const v = one(k);
    if (!v) return undefined;
    const n = Number(toEnDigits(v).replace(/[^0-9]/g, ""));
    return Number.isFinite(n) && n > 0 ? n : undefined;
  };

  const sort = SORT_KEYS.includes(one("sort") ?? "") ? (one("sort") as string) : "latest";
  const filters: ShopFilters = {
    q: one("q"),
    category: one("category"),
    min: num("min"),
    max: num("max"),
    sizes: many("size"),
    colors: many("color"),
    sale: one("sale") === "1",
    inStock: one("stock") === "1",
    sort,
    page: num("page"),
  };

  const [result, options, categories] = await Promise.all([
    getShopProducts(filters),
    getFilterOptions(),
    getCategoriesWithCounts(),
  ]);
  const currentCat = categories.find((c) => c.slug === filters.category);

  const baseParams: Record<string, string | string[] | undefined> = {
    q: filters.q,
    category: filters.category,
    min: filters.min ? String(filters.min) : undefined,
    max: filters.max ? String(filters.max) : undefined,
    size: filters.sizes,
    color: filters.colors,
    sale: filters.sale ? "1" : undefined,
    stock: filters.inStock ? "1" : undefined,
    sort: sort !== "latest" ? sort : undefined,
  };
  const buildHref = (overrides: Record<string, string | string[] | undefined>) => {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...baseParams, ...overrides })) {
      if (Array.isArray(v)) v.forEach((x) => params.append(k, x));
      else if (v) params.set(k, v);
    }
    const s = params.toString();
    return s ? `/shop?${s}` : "/shop";
  };

  const sortHrefs = Object.fromEntries(
    SORT_KEYS.map((k) => [k, buildHref({ sort: k === "latest" ? undefined : k, page: undefined })]),
  );

  const title = filters.q
    ? `نتایج جستجو برای «${filters.q}»`
    : currentCat?.name ?? (filters.sale ? "حراج ویژه" : "فروشگاه");
  const crumbs: Crumb[] = [{ label: "خانه", href: "/" }, { label: "فروشگاه", href: currentCat || filters.q ? "/shop" : undefined }];
  if (currentCat) crumbs.push({ label: currentCat.name });
  if (filters.q) crumbs.push({ label: `جستجو: ${filters.q}` });

  const from = result.total ? (result.page - 1) * result.perPage + 1 : 0;
  const to = Math.min(result.page * result.perPage, result.total);

  const chips: { label: string; href: string }[] = [];
  if (currentCat) chips.push({ label: currentCat.name, href: buildHref({ category: undefined, page: undefined }) });
  if (filters.q) chips.push({ label: `«${filters.q}»`, href: buildHref({ q: undefined, page: undefined }) });
  if (filters.min) chips.push({ label: `از ${formatNumber(filters.min)}`, href: buildHref({ min: undefined }) });
  if (filters.max) chips.push({ label: `تا ${formatNumber(filters.max)}`, href: buildHref({ max: undefined }) });
  filters.sizes?.forEach((s) =>
    chips.push({ label: `سایز ${toFaDigits(s)}`, href: buildHref({ size: filters.sizes?.filter((x) => x !== s) }) }),
  );
  filters.colors?.forEach((c) =>
    chips.push({ label: c, href: buildHref({ color: filters.colors?.filter((x) => x !== c) }) }),
  );
  if (filters.sale) chips.push({ label: "فقط تخفیف‌دار", href: buildHref({ sale: undefined }) });
  if (filters.inStock) chips.push({ label: "فقط موجود", href: buildHref({ stock: undefined }) });

  return (
    <>
      <PageHeader title={title} crumbs={crumbs}>
        {currentCat?.description && <p className="mt-3 max-w-2xl text-sm text-stone-600">{currentCat.description}</p>}
      </PageHeader>

      <div className="container-x grid gap-8 py-10 lg:grid-cols-[270px_1fr]">
        <input id="filters-toggle" type="checkbox" className="peer sr-only" />
        <label htmlFor="filters-toggle" className="btn btn-outline w-full cursor-pointer lg:hidden">
          <SlidersHorizontal size={16} />
          نمایش / پنهان کردن فیلترها
        </label>

        <aside className="hidden space-y-8 peer-checked:block lg:block">
          <section>
            <h3 className="widget-title">دسته‌بندی محصولات</h3>
            <ul className="space-y-1 text-sm">
              <li>
                <Link
                  href={buildHref({ category: undefined, page: undefined })}
                  className={`flex items-center justify-between rounded-md px-3 py-2 transition hover:bg-cream ${
                    !filters.category ? "bg-cream font-bold text-brand-700" : ""
                  }`}
                >
                  همه محصولات
                </Link>
              </li>
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={buildHref({ category: c.slug, page: undefined })}
                    className={`flex items-center justify-between rounded-md px-3 py-2 transition hover:bg-cream ${
                      filters.category === c.slug ? "bg-cream font-bold text-brand-700" : ""
                    }`}
                  >
                    {c.name}
                    <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] text-stone-500">
                      {toFaDigits(c.count)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <form action="/shop" method="get" className="space-y-8">
            {filters.q && <input type="hidden" name="q" value={filters.q} />}
            {filters.category && <input type="hidden" name="category" value={filters.category} />}
            {sort !== "latest" && <input type="hidden" name="sort" value={sort} />}

            <section>
              <h3 className="widget-title">فیلتر بر اساس قیمت (تومان)</h3>
              <div className="grid grid-cols-2 gap-2">
                <input
                  name="min"
                  type="number"
                  min={0}
                  step={10000}
                  defaultValue={filters.min}
                  placeholder={`از ${formatNumber(options.minPrice)}`}
                  className="field text-xs"
                  aria-label="حداقل قیمت"
                />
                <input
                  name="max"
                  type="number"
                  min={0}
                  step={10000}
                  defaultValue={filters.max}
                  placeholder={`تا ${formatNumber(options.maxPrice)}`}
                  className="field text-xs"
                  aria-label="حداکثر قیمت"
                />
              </div>
            </section>

            {options.sizes.length > 0 && (
              <section>
                <h3 className="widget-title">فیلتر بر اساس سایز</h3>
                <div className="flex flex-wrap gap-2">
                  {options.sizes.map((s) => (
                    <label key={s} className="cursor-pointer">
                      <input
                        type="checkbox"
                        name="size"
                        value={s}
                        defaultChecked={filters.sizes?.includes(s)}
                        className="peer sr-only"
                      />
                      <span className="flex h-9 min-w-10 items-center justify-center rounded-md border border-stone-300 px-2 text-xs font-medium transition peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white hover:border-ink">
                        {toFaDigits(s)}
                      </span>
                    </label>
                  ))}
                </div>
              </section>
            )}

            {options.colors.length > 0 && (
              <section>
                <h3 className="widget-title">فیلتر بر اساس رنگ</h3>
                <div className="grid grid-cols-2 gap-2">
                  {options.colors.map((c) => (
                    <label key={c.name} className="cursor-pointer">
                      <input
                        type="checkbox"
                        name="color"
                        value={c.name}
                        defaultChecked={filters.colors?.includes(c.name)}
                        className="peer sr-only"
                      />
                      <span className="flex items-center gap-2 rounded-md border border-transparent px-2 py-1.5 text-xs transition peer-checked:border-ink peer-checked:bg-cream hover:bg-stone-50">
                        <span
                          className="h-4 w-4 shrink-0 rounded-full border border-black/15"
                          style={{ backgroundColor: c.hex }}
                        />
                        {c.name}
                      </span>
                    </label>
                  ))}
                </div>
              </section>
            )}

            <section>
              <h3 className="widget-title">وضعیت محصول</h3>
              <div className="space-y-3 text-sm">
                <label className="flex cursor-pointer items-center gap-2">
                  <input type="checkbox" name="sale" value="1" defaultChecked={filters.sale} className="h-4 w-4 accent-ink" />
                  فقط محصولات تخفیف‌دار
                </label>
                <label className="flex cursor-pointer items-center gap-2">
                  <input type="checkbox" name="stock" value="1" defaultChecked={filters.inStock} className="h-4 w-4 accent-ink" />
                  فقط کالاهای موجود
                </label>
              </div>
            </section>

            <div className="flex gap-2">
              <button type="submit" className="btn btn-dark flex-1">
                اعمال فیلتر
              </button>
              <Link href="/shop" className="btn btn-outline">
                حذف همه
              </Link>
            </div>
          </form>
        </aside>

        <div className="min-w-0">
          <div className="mb-6 flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="px-2 text-sm text-stone-600">
              {result.total > 0
                ? `نمایش ${toFaDigits(from)}–${toFaDigits(to)} از ${toFaDigits(result.total)} نتیجه`
                : "هیچ نتیجه‌ای یافت نشد"}
            </p>
            <SortSelect current={sort} hrefs={sortHrefs} />
          </div>

          {chips.length > 0 && (
            <div className="mb-6 flex flex-wrap items-center gap-2">
              <span className="text-xs text-stone-500">فیلترهای فعال:</span>
              {chips.map((c) => (
                <Link
                  key={c.label}
                  href={c.href}
                  className="flex items-center gap-1 rounded-full border border-stone-300 bg-white px-3 py-1 text-xs transition hover:border-red-400 hover:text-red-600"
                >
                  {c.label}
                  <X size={12} />
                </Link>
              ))}
              <Link href="/shop" className="text-xs font-semibold text-red-600 hover:underline">
                پاک کردن همه
              </Link>
            </div>
          )}

          {result.items.length > 0 ? (
            <ProductGrid products={result.items} cols={3} />
          ) : (
            <div className="flex flex-col items-center rounded-2xl border border-dashed border-stone-300 bg-stone-50 px-6 py-16 text-center">
              <PackageSearch size={48} className="text-stone-400" />
              <h2 className="mt-4 text-lg font-bold">محصولی مطابق با انتخاب شما یافت نشد.</h2>
              <p className="mt-2 text-sm text-stone-500">فیلترها را تغییر دهید یا عبارت دیگری را جستجو کنید.</p>
              <Link href="/shop" className="btn btn-dark mt-6">
                مشاهده همه محصولات
              </Link>
            </div>
          )}

          {result.pageCount > 1 && (
            <nav className="mt-12 flex items-center justify-center gap-2" aria-label="صفحه‌بندی">
              {result.page > 1 && (
                <Link
                  href={buildHref({ page: String(result.page - 1) })}
                  className="flex h-10 w-10 items-center justify-center rounded-md border border-stone-300 hover:border-ink"
                  aria-label="صفحه قبل"
                >
                  <ChevronRight size={16} />
                </Link>
              )}
              {Array.from({ length: result.pageCount }, (_, i) => i + 1).map((p) => (
                <Link
                  key={p}
                  href={buildHref({ page: p > 1 ? String(p) : undefined })}
                  className={`flex h-10 w-10 items-center justify-center rounded-md border text-sm font-semibold transition ${
                    p === result.page ? "border-ink bg-ink text-white" : "border-stone-300 hover:border-ink"
                  }`}
                >
                  {toFaDigits(p)}
                </Link>
              ))}
              {result.page < result.pageCount && (
                <Link
                  href={buildHref({ page: String(result.page + 1) })}
                  className="flex h-10 w-10 items-center justify-center rounded-md border border-stone-300 hover:border-ink"
                  aria-label="صفحه بعد"
                >
                  <ChevronLeft size={16} />
                </Link>
              )}
            </nav>
          )}
        </div>
      </div>
    </>
  );
}
