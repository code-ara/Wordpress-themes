import Link from "next/link";
import { ChevronLeft } from "@/components/icons";
import { ProductCard } from "@/components/ProductCard";
import { ShopSidebar } from "@/components/ShopSidebar";
import { Toolbar } from "@/components/ShopControls";
import { EmptyState } from "@/components/ui";
import { cn, formatNumber } from "@/lib/format";
import { buildQuery, pageSizeFor, type ShopState } from "@/lib/shop";
import type { CategoryData, ProductCardData } from "@/lib/types";

/**
 * نمای مشترک صفحه فروشگاه. هم صفحه‌ی سروری (/products) و هم نسخه‌ی استاتیک
 * (StaticCatalog، برای GitHub Pages) از همین کامپوننت استفاده می‌کنند.
 */
export function CatalogView({
  state,
  items,
  total,
  brands,
  categories,
  bounds,
}: {
  state: ShopState;
  items: ProductCardData[];
  total: number;
  brands: string[];
  categories: CategoryData[];
  bounds: { min: number; max: number };
}) {
  const pageSize = pageSizeFor(state);
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const activeCategory = categories.find((c) => c.slug === state.category);

  return (
    <div className="container-x py-8">
      <nav className="mb-5 flex flex-wrap items-center gap-1.5 text-[11.5px] text-ink-soft">
        <Link href="/" className="hover:text-brand-700">
          خانه
        </Link>
        <span>/</span>
        <Link href="/products" className="hover:text-brand-700">
          فروشگاه
        </Link>
        {activeCategory && (
          <>
            <span>/</span>
            <span className="font-bold text-ink">{activeCategory.name}</span>
          </>
        )}
        {state.q && (
          <>
            <span>/</span>
            <span className="font-bold text-ink">جستجو: {state.q}</span>
          </>
        )}
      </nav>

      <div className="mb-6 overflow-hidden rounded-3xl bg-brand-950 px-6 py-6 text-sand-100 md:px-8">
        <h1 className="text-xl font-black md:text-2xl">
          {activeCategory ? activeCategory.name : state.q ? `نتایج «${state.q}»` : "همه محصولات"}
        </h1>
        <p className="mt-2 max-w-3xl text-[12.5px] leading-7 text-sand-300">
          {activeCategory?.tagline ??
            "لوازم خانگی برقی سنگین و سبک با گارانتی رسمی؛ قیمت‌ها به‌روز است و موجودی انبار به‌صورت زنده نمایش داده می‌شود."}
        </p>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <ShopSidebar
          categories={categories}
          brands={brands}
          bounds={bounds}
          state={state}
        />

        <div className="min-w-0 flex-1">
          <Toolbar state={state} total={total} />

          {items.length === 0 ? (
            <EmptyState
              title="محصولی با این فیلترها پیدا نشد"
              description="محدوده قیمت یا برند انتخابی را تغییر دهید یا عبارت دیگری را جستجو کنید."
              action={
                <Link href="/products" className="btn btn-primary mt-2 px-5 py-2.5 text-sm">
                  پاک کردن فیلترها
                </Link>
              }
            />
          ) : state.view === "list" ? (
            <div className="space-y-4">
              {items.map((p) => (
                <ProductCard key={p.id} product={p} view="list" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
              {items.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}

          {pageCount > 1 && (
            <nav className="mt-8 flex flex-wrap items-center justify-center gap-1.5">
              <PageLink
                href={`/products${buildQuery({ ...state, page: Math.max(1, state.page - 1) })}`}
                disabled={state.page <= 1}
                label="قبلی"
              />
              {Array.from({ length: pageCount }, (_, i) => i + 1)
                .filter(
                  (p) =>
                    p === 1 || p === pageCount || Math.abs(p - state.page) <= 1,
                )
                .map((p, idx, arr) => (
                  <span key={p} className="flex items-center gap-1.5">
                    {idx > 0 && arr[idx - 1] !== p - 1 && (
                      <span className="px-1 text-ink-soft/60">…</span>
                    )}
                    <PageLink
                      href={`/products${buildQuery({ ...state, page: p })}`}
                      active={p === state.page}
                      label={formatNumber(p)}
                    />
                  </span>
                ))}
              <PageLink
                href={`/products${buildQuery({ ...state, page: Math.min(pageCount, state.page + 1) })}`}
                disabled={state.page >= pageCount}
                label="بعدی"
              />
            </nav>
          )}

          <p className="mt-6 text-center text-[11.5px] text-ink-soft/70">
            نمایش {formatNumber((state.page - 1) * pageSize + 1)} تا{" "}
            {formatNumber(Math.min(state.page * pageSize, total))} از {formatNumber(total)} کالا
          </p>
        </div>
      </div>

      <section className="mt-12 grid gap-3 rounded-3xl bg-sand-100 p-6 md:grid-cols-3">
        {categories.slice(0, 6).map((c) => (
          <Link
            key={c.id}
            href={`/products?category=${c.slug}`}
            className="group flex items-center justify-between gap-3 rounded-2xl bg-white p-3.5 ring-1 ring-sand-200 transition hover:ring-brand-300"
          >
            <span className="text-[12.5px] font-bold text-ink group-hover:text-brand-700">
              {c.name}
            </span>
            <span className="flex items-center gap-2 text-[11px] text-ink-soft">
              {formatNumber(c.count)} کالا
              <ChevronLeft className="h-3.5 w-3.5" />
            </span>
          </Link>
        ))}
      </section>
    </div>
  );
}

function PageLink({
  href,
  label,
  active,
  disabled,
}: {
  href: string;
  label: string;
  active?: boolean;
  disabled?: boolean;
}) {
  if (disabled) {
    return (
      <span className="grid h-9 min-w-9 place-items-center rounded-xl bg-sand-100 px-3 text-[12.5px] font-bold text-ink-soft/40">
        {label}
      </span>
    );
  }
  return (
    <Link
      href={href}
      className={cn(
        "grid h-9 min-w-9 place-items-center rounded-xl px-3 text-[12.5px] font-bold transition",
        active
          ? "bg-brand-800 text-sand-50"
          : "bg-white text-ink-soft ring-1 ring-sand-200 hover:bg-brand-50 hover:text-brand-800",
      )}
    >
      {label}
    </Link>
  );
}
