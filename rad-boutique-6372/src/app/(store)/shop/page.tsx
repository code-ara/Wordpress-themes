import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDownIcon, CloseIcon } from "@/components/icons";
import { ProductCard } from "@/components/product-card";
import { getCategories, listProducts, type CategoryWithCount } from "@/lib/data";
import { effectivePrice, toFa } from "@/lib/format";
import { PRICE_RANGES, SORT_OPTIONS } from "@/lib/shop-config";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "فروشگاه",
  description: "همهٔ محصولات بوتیک مردانه راد: کت‌وشلوار، پیراهن، پالتو، بافت، شلوار، کفش و اکسسوری.",
};

type Params = { cat?: string; q?: string; size?: string; price?: string; sort?: string; sale?: string; page?: string };

const PER_PAGE = 30;

function hrefFor(current: Params, patch: Partial<Params>): string {
  // Any filter change goes back to the first page.
  const next: Params = { ...current, page: undefined, ...patch };
  const qs = new URLSearchParams();
  (Object.keys(next) as (keyof Params)[]).forEach((key) => {
    const value = next[key];
    if (value) qs.set(key, value);
  });
  const s = qs.toString();
  return s ? `/shop?${s}` : "/shop";
}

const LETTER_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"];

function sortSizes(sizes: string[]): string[] {
  return [...sizes].sort((a, b) => {
    const na = Number(a);
    const nb = Number(b);
    const aNum = !Number.isNaN(na);
    const bNum = !Number.isNaN(nb);
    if (aNum && bNum) return na - nb;
    if (aNum !== bNum) return aNum ? 1 : -1;
    return LETTER_ORDER.indexOf(a) - LETTER_ORDER.indexOf(b);
  });
}

function FilterPanel({
  params,
  categories,
  sizes,
  totalAll,
}: {
  params: Params;
  categories: CategoryWithCount[];
  sizes: string[];
  totalAll: number;
}) {
  const row = "flex items-center justify-between gap-3 py-1.5 text-[15px] transition-colors hover:text-ink";
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-sm font-semibold">دسته‌بندی</h2>
        <ul className="mt-3">
          <li>
            <Link
              href={hrefFor(params, { cat: undefined, size: undefined })}
              aria-current={!params.cat ? "true" : undefined}
              className={`${row} ${!params.cat ? "font-semibold text-ink" : "text-graphite"}`}
            >
              <span className="flex items-center gap-2">
                <span className={`h-1.5 w-1.5 rounded-full ${!params.cat ? "bg-tape-deep" : "bg-transparent"}`} />
                همهٔ محصولات
              </span>
              <span className="text-xs text-muted">{toFa(totalAll)}</span>
            </Link>
          </li>
          {categories.map((c) => {
            const active = params.cat === c.slug;
            return (
              <li key={c.id}>
                <Link
                  href={hrefFor(params, { cat: c.slug, size: undefined })}
                  aria-current={active ? "true" : undefined}
                  className={`${row} ${active ? "font-semibold text-ink" : "text-graphite"}`}
                >
                  <span className="flex items-center gap-2">
                    <span className={`h-1.5 w-1.5 rounded-full ${active ? "bg-tape-deep" : "bg-transparent"}`} />
                    {c.name}
                  </span>
                  <span className="text-xs text-muted">{toFa(c.productCount)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {sizes.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold">سایز</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {sizes.map((sz) => {
              const active = params.size === sz;
              return (
                <Link
                  key={sz}
                  href={hrefFor(params, { size: active ? undefined : sz })}
                  aria-current={active ? "true" : undefined}
                  className={`grid h-10 min-w-11 place-items-center rounded-[3px] border px-2.5 text-sm font-medium transition-colors ${
                    active ? "border-ink bg-ink text-chalk" : "border-line bg-white hover:border-ink"
                  }`}
                >
                  {toFa(sz)}
                </Link>
              );
            })}
          </div>
        </div>
      )}

      <div>
        <h2 className="text-sm font-semibold">قیمت</h2>
        <ul className="mt-3">
          {PRICE_RANGES.map((r) => {
            const active = params.price === r.id;
            return (
              <li key={r.id}>
                <Link
                  href={hrefFor(params, { price: active ? undefined : r.id })}
                  aria-current={active ? "true" : undefined}
                  className={`flex items-center gap-2.5 py-1.5 text-[15px] transition-colors hover:text-ink ${
                    active ? "font-semibold text-ink" : "text-graphite"
                  }`}
                >
                  <span
                    className={`grid h-[18px] w-[18px] place-items-center rounded-full border ${
                      active ? "border-ink" : "border-ink/30"
                    }`}
                  >
                    {active && <span className="h-2.5 w-2.5 rounded-full bg-ink" />}
                  </span>
                  {r.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      <div>
        <Link
          href={hrefFor(params, { sale: params.sale ? undefined : "1" })}
          aria-current={params.sale ? "true" : undefined}
          className="flex items-center gap-2.5 text-[15px] font-medium"
        >
          <span
            className={`grid h-[18px] w-[18px] place-items-center rounded-[3px] border ${
              params.sale ? "border-wine bg-wine" : "border-ink/30"
            }`}
          >
            {params.sale && (
              <svg viewBox="0 0 12 12" className="h-3 w-3 fill-none stroke-white stroke-2">
                <path d="m2.500 6.500 2.500 2.500 4.500-5.500" />
              </svg>
            )}
          </span>
          فقط کالاهای حراجی
        </Link>
      </div>
    </div>
  );
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const one = (key: string): string | undefined => {
    const v = raw[key];
    const s = Array.isArray(v) ? v[0] : v;
    return s?.trim() || undefined;
  };

  const categories = await getCategories();
  const params: Params = {
    cat: one("cat"),
    q: one("q")?.slice(0, 60),
    size: one("size")?.slice(0, 10),
    price: one("price"),
    sort: one("sort"),
    sale: one("sale") === "1" ? "1" : undefined,
  };

  const activeCat = categories.find((c) => c.slug === params.cat);
  if (!activeCat) {
    params.cat = undefined;
    params.size = undefined;
  }
  const range = PRICE_RANGES.find((r) => r.id === params.price);
  if (!range) params.price = undefined;
  if (!SORT_OPTIONS.some((o) => o.id === params.sort) || params.sort === "newest") params.sort = undefined;
  const sort = params.sort ?? "newest";

  const base = await listProducts({
    category: params.cat,
    q: params.q,
    min: range && range.min > 0 ? range.min : undefined,
    max: range && range.max < Number.MAX_SAFE_INTEGER ? range.max : undefined,
    sale: !!params.sale,
  });

  const sizes = activeCat ? sortSizes([...new Set(base.flatMap((p) => p.sizes))]) : [];
  if (params.size && !sizes.includes(params.size)) params.size = undefined;

  let results = params.size ? base.filter((p) => p.sizes.includes(params.size!)) : base;
  if (sort === "popular") results = [...results].sort((a, b) => b.soldCount - a.soldCount);
  else if (sort === "price-asc") results = [...results].sort((a, b) => effectivePrice(a) - effectivePrice(b));
  else if (sort === "price-desc") results = [...results].sort((a, b) => effectivePrice(b) - effectivePrice(a));

  const totalPages = Math.max(1, Math.ceil(results.length / PER_PAGE));
  const page = Math.min(totalPages, Math.max(1, Number.parseInt(one("page") ?? "1", 10) || 1));
  params.page = page > 1 ? String(page) : undefined;
  const visible = results.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const totalAll = categories.reduce((n, c) => n + c.productCount, 0);
  const title = params.q
    ? `نتیجهٔ جست‌وجو برای «${params.q}»`
    : activeCat
      ? activeCat.name
      : params.sale
        ? "حراج"
        : "همهٔ محصولات";
  const subtitle = !params.q && activeCat ? activeCat.blurb : null;

  const chips: { label: string; href: string }[] = [];
  if (params.q) chips.push({ label: `جست‌وجو: ${params.q}`, href: hrefFor(params, { q: undefined }) });
  if (activeCat && (params.q || params.sale)) {
    chips.push({ label: activeCat.name, href: hrefFor(params, { cat: undefined, size: undefined }) });
  }
  if (params.size) chips.push({ label: `سایز ${toFa(params.size)}`, href: hrefFor(params, { size: undefined }) });
  if (range) chips.push({ label: range.label, href: hrefFor(params, { price: undefined }) });
  if (params.sale && (activeCat || params.q)) chips.push({ label: "حراجی", href: hrefFor(params, { sale: undefined }) });
  const filterCount = [params.cat, params.size, params.price, params.sale].filter(Boolean).length;

  return (
    <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8 lg:pt-12">
      <nav aria-label="مسیر" className="text-[13px] text-muted">
        <Link href="/" className="hover:text-ink">
          خانه
        </Link>
        <span className="mx-2">/</span>
        <Link href="/shop" className="hover:text-ink">
          فروشگاه
        </Link>
        {activeCat && (
          <>
            <span className="mx-2">/</span>
            <span className="text-ink">{activeCat.name}</span>
          </>
        )}
      </nav>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <h1 className="display text-[40px] sm:text-[52px]">{title}</h1>
          {subtitle && <p className="mt-1 text-[15px] text-muted">{subtitle}</p>}
        </div>
        <p className="text-sm text-muted" role="status">
          {toFa(results.length)} محصول
        </p>
      </div>

      <div className="mt-6 lg:grid lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-12">
        <aside aria-label="فیلترها" className="hidden lg:block">
          <div className="sticky top-28">
            <FilterPanel params={params} categories={categories} sizes={sizes} totalAll={totalAll} />
          </div>
        </aside>

        <div>
          <details className="group mb-5 rounded-[3px] border border-line bg-white lg:hidden">
            <summary className="flex h-12 items-center justify-between px-4 text-[15px] font-semibold">
              <span>
                فیلترها
                {filterCount > 0 && (
                  <span className="ms-2 rounded-full bg-tape px-2 py-0.5 text-xs font-bold">{toFa(filterCount)}</span>
                )}
              </span>
              <ChevronDownIcon className="h-5 w-5 transition-transform group-open:rotate-180" />
            </summary>
            <div className="border-t border-line p-4">
              <FilterPanel params={params} categories={categories} sizes={sizes} totalAll={totalAll} />
            </div>
          </details>

          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {chips.map((chip) => (
                <Link
                  key={chip.label}
                  href={chip.href}
                  aria-label={`حذف فیلتر ${chip.label}`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-white ps-3.5 pe-2.5 text-[13px] transition-colors hover:border-ink"
                >
                  {chip.label}
                  <CloseIcon className="h-3.5 w-3.5" />
                </Link>
              ))}
              {chips.length > 1 && (
                <Link href="/shop" className="px-2 text-[13px] text-muted underline underline-offset-4 hover:text-ink">
                  پاک کردن همه
                </Link>
              )}
            </div>
            <nav
              aria-label="مرتب‌سازی"
              className="-mx-1 flex max-w-full items-center gap-1 overflow-x-auto text-[13.5px]"
            >
              {SORT_OPTIONS.map((o) => {
                const active = sort === o.id;
                return (
                  <Link
                    key={o.id}
                    href={hrefFor(params, { sort: o.id === "newest" ? undefined : o.id })}
                    aria-current={active ? "true" : undefined}
                    className={`shrink-0 rounded-full px-3 py-1.5 transition-colors ${
                      active ? "bg-ink font-semibold text-chalk" : "text-graphite hover:bg-ink/5"
                    }`}
                  >
                    {o.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {results.length > 0 ? (
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 md:grid-cols-3 lg:gap-y-12">
              {visible.map((p, i) => (
                <ProductCard key={p.id} product={p} eager={i < 3} />
              ))}
            </div>
          ) : null}

          {totalPages > 1 && (
            <nav aria-label="صفحه‌های فروشگاه" className="mt-12 flex items-center justify-center gap-4">
              {page > 1 ? (
                <Link
                  href={hrefFor(params, { page: page > 2 ? String(page - 1) : undefined })}
                  rel="prev"
                  className="btn btn-outline h-11 px-5 text-sm"
                >
                  صفحهٔ قبل
                </Link>
              ) : (
                <span className="btn h-11 border border-line px-5 text-sm text-muted/60" aria-hidden="true">
                  صفحهٔ قبل
                </span>
              )}
              <span className="text-sm text-graphite">
                صفحهٔ {toFa(page)} از {toFa(totalPages)}
              </span>
              {page < totalPages ? (
                <Link href={hrefFor(params, { page: String(page + 1) })} rel="next" className="btn btn-outline h-11 px-5 text-sm">
                  صفحهٔ بعد
                </Link>
              ) : (
                <span className="btn h-11 border border-line px-5 text-sm text-muted/60" aria-hidden="true">
                  صفحهٔ بعد
                </span>
              )}
            </nav>
          )}

          {results.length === 0 && (
            <div className="mt-6 border border-dashed border-ink/20 px-6 py-16 text-center">
              <p className="display text-3xl">چیزی با این مشخصات پیدا نشد</p>
              <p className="mx-auto mt-3 max-w-md text-[15px] text-muted">
                {params.q
                  ? "املای عبارت را بررسی کنید یا با کلمهٔ کلی‌تری مثل «پیراهن» یا «کفش» جست‌وجو کنید."
                  : "یکی از فیلترها را بردارید تا محصولات بیشتری ببینید."}
              </p>
              <Link href="/shop" className="btn btn-ink mt-7">
                دیدن همهٔ محصولات
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
