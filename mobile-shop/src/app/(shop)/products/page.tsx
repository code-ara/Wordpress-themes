import Link from "next/link";
import type { Metadata } from "next";
import { ProductCard } from "@/components/product-card";
import { faDigits, formatNumber } from "@/lib/format";
import { getBrands, getCategories, getProducts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "فروشگاه",
  description: "لیست کامل گوشی موبایل، لوازم جانبی و ساعت هوشمند با فیلتر قیمت و برند.",
};

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

function all(value: string | string[] | undefined): string[] {
  if (Array.isArray(value)) return value.filter(Boolean);
  return value ? [value] : [];
}

const sortOptions = [
  { value: "newest", label: "جدیدترین" },
  { value: "popular", label: "محبوب‌ترین" },
  { value: "cheap", label: "ارزان‌ترین" },
  { value: "expensive", label: "گران‌ترین" },
  { value: "rating", label: "بیشترین امتیاز" },
  { value: "discount", label: "بیشترین تخفیف" },
];

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const categorySlug = first(params.category);
  const q = first(params.q).trim();
  const sort = first(params.sort) || "newest";
  const selectedBrands = all(params.brand);
  const minPrice = Number(first(params.min)) || undefined;
  const maxPrice = Number(first(params.max)) || undefined;
  const page = Math.max(1, Number(first(params.page)) || 1);
  const perPage = 9;

  const [categories, brands, result] = await Promise.all([
    getCategories(),
    getBrands(),
    getProducts({
      category: categorySlug || undefined,
      brand: selectedBrands,
      q: q || undefined,
      sort,
      min: minPrice,
      max: maxPrice,
      limit: perPage,
      offset: (page - 1) * perPage,
    }),
  ]);

  const activeCategory = categories.find((category) => category.slug === categorySlug);
  const totalPages = Math.max(1, Math.ceil(result.total / perPage));

  const buildQuery = (overrides: Record<string, string | undefined>) => {
    const base = new URLSearchParams();
    if (categorySlug) base.set("category", categorySlug);
    if (q) base.set("q", q);
    if (sort !== "newest") base.set("sort", sort);
    if (minPrice) base.set("min", String(minPrice));
    if (maxPrice) base.set("max", String(maxPrice));
    for (const brand of selectedBrands) base.append("brand", brand);
    for (const [key, value] of Object.entries(overrides)) {
      if (value === undefined || value === "") base.delete(key);
      else base.set(key, value);
    }
    const query = base.toString();
    return query ? `/products?${query}` : "/products";
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8">
      <nav className="flex items-center gap-2 text-[11px] text-ink-600/60">
        <Link href="/" className="hover:text-brand-600">
          خانه
        </Link>
        <span>/</span>
        <Link href="/products" className="hover:text-brand-600">
          فروشگاه
        </Link>
        {activeCategory && (
          <>
            <span>/</span>
            <span className="text-ink-900">{activeCategory.name}</span>
          </>
        )}
      </nav>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-ink-900 sm:text-3xl">
            {activeCategory ? activeCategory.name : q ? `نتایج جستجو برای «${q}»` : "همه محصولات"}
          </h1>
          <p className="mt-2 text-xs text-ink-600/60">
            {faDigits(result.total)} محصول یافت شد
            {activeCategory ? ` در دسته ${activeCategory.name}` : ""}
          </p>
        </div>

        <form method="get" action="/products" className="flex items-center gap-2">
          {categorySlug && <input type="hidden" name="category" value={categorySlug} />}
          {q && <input type="hidden" name="q" value={q} />}
          {selectedBrands.map((brand) => (
            <input key={brand} type="hidden" name="brand" value={brand} />
          ))}
          {minPrice && <input type="hidden" name="min" value={minPrice} />}
          {maxPrice && <input type="hidden" name="max" value={maxPrice} />}
          <label className="text-[11px] font-semibold text-ink-600/60" htmlFor="sort">
            مرتب‌سازی:
          </label>
          <select
            id="sort"
            name="sort"
            defaultValue={sort}
            className="rounded-xl border border-ink-100 bg-white px-3 py-2 text-xs font-semibold text-ink-900 outline-none focus:border-brand-400"
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-xl bg-ink-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-600"
          >
            اعمال
          </button>
        </form>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[16rem_1fr]">
        {/* Filters */}
        <aside className="h-fit space-y-4 rounded-3xl border border-ink-100 bg-white p-5 lg:sticky lg:top-40">
          <form method="get" action="/products" className="space-y-5">
            {q && <input type="hidden" name="q" value={q} />}
            <input type="hidden" name="sort" value={sort} />
            {categorySlug && <input type="hidden" name="category" value={categorySlug} />}

            <div>
              <p className="mb-3 text-sm font-bold text-ink-900">دسته‌بندی</p>
              <div className="space-y-1.5">
                <Link
                  href={buildQuery({ category: undefined, page: undefined })}
                  className={`block rounded-xl px-3 py-2 text-xs font-medium transition ${
                    !categorySlug ? "bg-brand-50 text-brand-700" : "text-ink-700 hover:bg-ink-50"
                  }`}
                >
                  همه دسته‌ها
                </Link>
                {categories.map((category) => (
                  <Link
                    key={category.id}
                    href={buildQuery({ category: category.slug, page: undefined })}
                    className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition ${
                      categorySlug === category.slug
                        ? "bg-brand-50 text-brand-700"
                        : "text-ink-700 hover:bg-ink-50"
                    }`}
                  >
                    <span>
                      <span className="me-1.5">{category.icon}</span>
                      {category.name}
                    </span>
                    <span className="text-[10px] text-ink-600/40">
                      {faDigits(category.productCount)}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="border-t border-ink-100 pt-4">
              <p className="mb-3 text-sm font-bold text-ink-900">برند</p>
              <div className="space-y-2">
                {brands.map((brand) => (
                  <label key={brand} className="flex items-center gap-2 text-xs text-ink-700">
                    <input
                      type="checkbox"
                      name="brand"
                      value={brand}
                      defaultChecked={selectedBrands.includes(brand)}
                      className="h-4 w-4 rounded border-ink-100 accent-brand-500"
                    />
                    {brand}
                  </label>
                ))}
              </div>
            </div>

            <div className="border-t border-ink-100 pt-4">
              <p className="mb-3 text-sm font-bold text-ink-900">محدوده قیمت (تومان)</p>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  name="min"
                  min={0}
                  step={100000}
                  defaultValue={minPrice ?? ""}
                  placeholder="از"
                  className="w-full rounded-xl border border-ink-100 px-3 py-2 text-xs outline-none focus:border-brand-400"
                />
                <input
                  type="number"
                  name="max"
                  min={0}
                  step={100000}
                  defaultValue={maxPrice ?? ""}
                  placeholder="تا"
                  className="w-full rounded-xl border border-ink-100 px-3 py-2 text-xs outline-none focus:border-brand-400"
                />
              </div>
              {minPrice || maxPrice ? (
                <p className="mt-2 text-[11px] text-ink-600/60">
                  {minPrice ? `از ${formatNumber(minPrice)}` : "بدون کف"} تا{" "}
                  {maxPrice ? `${formatNumber(maxPrice)}` : "بدون سقف"} تومان
                </p>
              ) : null}
            </div>

            <button
              type="submit"
              className="w-full rounded-2xl bg-brand-500 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600"
            >
              اعمال فیلترها
            </button>
            <Link
              href="/products"
              className="block text-center text-[11px] font-semibold text-ink-600/60 hover:text-brand-600"
            >
              حذف همه فیلترها
            </Link>
          </form>
        </aside>

        {/* Grid */}
        <div>
          {result.items.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-ink-100 bg-white p-14 text-center">
              <p className="text-4xl">🔍</p>
              <p className="mt-4 text-sm font-bold text-ink-900">محصولی با این مشخصات پیدا نشد</p>
              <p className="mt-2 text-xs text-ink-600/60">
                فیلترها را تغییر دهید یا جستجو را با عبارت دیگری امتحان کنید.
              </p>
              <Link
                href="/products"
                className="mt-6 inline-block rounded-2xl bg-brand-500 px-6 py-2.5 text-sm font-bold text-white"
              >
                مشاهده همه محصولات
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {result.items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  {page > 1 && (
                    <Link
                      href={buildQuery({ page: String(page - 1) })}
                      className="rounded-xl border border-ink-100 bg-white px-4 py-2 text-xs font-semibold text-ink-700 transition hover:border-brand-400"
                    >
                      قبلی
                    </Link>
                  )}
                  {Array.from({ length: totalPages }, (_, index) => index + 1).map((number) => (
                    <Link
                      key={number}
                      href={buildQuery({ page: String(number) })}
                      className={`grid h-9 w-9 place-items-center rounded-xl text-xs font-bold transition ${
                        number === page
                          ? "bg-brand-500 text-white"
                          : "border border-ink-100 bg-white text-ink-700 hover:border-brand-400"
                      }`}
                    >
                      {faDigits(number)}
                    </Link>
                  ))}
                  {page < totalPages && (
                    <Link
                      href={buildQuery({ page: String(page + 1) })}
                      className="rounded-xl border border-ink-100 bg-white px-4 py-2 text-xs font-semibold text-ink-700 transition hover:border-brand-400"
                    >
                      بعدی
                    </Link>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
