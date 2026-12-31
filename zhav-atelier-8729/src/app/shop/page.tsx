import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { IconFilter, IconSearch } from "@/components/icons";
import { ProductCard } from "@/components/product-card";
import { ShopFilters, SortSelect } from "@/components/shop-filters";
import { getCategoriesWithCounts, listProducts } from "@/lib/queries";
import { faNum, normalizeDigits } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "فروشگاه",
  description: "همه محصولات بوتیک ژاو با فیلتر دسته‌بندی، قیمت و تخفیف.",
};

type SearchParams = Record<string, string | string[] | undefined>;

function first(v: string | string[] | undefined): string | undefined {
  return typeof v === "string" && v !== "" ? v : undefined;
}

function parsePrice(v: string | undefined): number | undefined {
  if (!v) return undefined;
  const n = Number(normalizeDigits(v));
  return Number.isFinite(n) && n >= 0 ? n : undefined;
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const cat = first(sp.cat);
  const q = first(sp.q);
  const sale = first(sp.sale) === "1";
  const inStock = first(sp.stock) === "1";
  const min = parsePrice(first(sp.min));
  const max = parsePrice(first(sp.max));
  const sort = first(sp.sort);

  const [categories, products] = await Promise.all([
    getCategoriesWithCounts(),
    listProducts({ cat, q, sale, inStock, min, max, sort }),
  ]);

  const activeCategory = categories.find((c) => c.slug === cat);
  const title = sale
    ? "حراج آخر فصل"
    : activeCategory
      ? activeCategory.name
      : q
        ? `نتایج جستجو برای «${q}»`
        : "فروشگاه بوتیک ژاو";

  const filterProps = categories.map((c) => ({ slug: c.slug, name: c.name, count: c.count }));

  return (
    <div className="container-shop py-10">
      <nav className="flex items-center gap-2 text-xs text-ink-400" aria-label="مسیر صفحه">
        <Link href="/" className="transition-colors hover:text-blush-600">
          خانه
        </Link>
        <span>/</span>
        <Link href="/shop" className="transition-colors hover:text-blush-600">
          فروشگاه
        </Link>
        {activeCategory && (
          <>
            <span>/</span>
            <span className="font-bold text-ink-700">{activeCategory.name}</span>
          </>
        )}
      </nav>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight">{title}</h1>
          <p className="mt-2 text-sm text-ink-400">
            {faNum(products.length)} کالا یافت شد
            {activeCategory?.tagline && (
              <span className="mx-2 text-cream-300">|</span>
            )}
            {activeCategory?.tagline}
          </p>
        </div>
        <Suspense fallback={<div className="field w-40 animate-pulse py-2.5" />}>
          <SortSelect />
        </Suspense>
      </div>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[18rem_1fr]">
        <aside className="lg:sticky lg:top-28">
          <details className="group mb-4 lg:hidden">
            <summary className="btn-outline w-full cursor-pointer list-none">
              <IconFilter className="h-4.5 w-4.5" />
              فیلترها و دسته‌بندی
            </summary>
            <div className="mt-3">
              <Suspense fallback={null}>
                <ShopFilters categories={filterProps} />
              </Suspense>
            </div>
          </details>
          <div className="hidden lg:block">
            <Suspense fallback={null}>
              <ShopFilters categories={filterProps} />
            </Suspense>
          </div>
        </aside>

        <div>
          {products.length === 0 ? (
            <div className="card flex flex-col items-center gap-4 p-16 text-center">
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-cream-100 text-ink-400">
                <IconSearch className="h-9 w-9" />
              </span>
              <h2 className="text-xl font-extrabold">کالایی مطابق فیلترهای شما پیدا نشد</h2>
              <p className="max-w-sm text-sm leading-6 text-ink-500">
                عبارت جستجو یا محدودهٔ قیمت را تغییر دهید، یا همهٔ محصولات فروشگاه را ببینید.
              </p>
              <Link href="/shop" className="btn-rose">
                مشاهده همه محصولات
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}