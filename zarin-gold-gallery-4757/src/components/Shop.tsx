import { useMemo, useState } from "react";
import { Check, ChevronDown, PackageSearch, RotateCcw, SlidersHorizontal, X } from "lucide-react";
import { CATEGORIES, PRODUCTS, type CategoryKey, type Product } from "../data/products";
import { faNum } from "../utils/format";
import ProductCard from "./ProductCard";

interface Props {
  category: CategoryKey;
  onCategoryChange: (c: CategoryKey) => void;
  query: string;
  wishlist: Set<number>;
  onAdd: (p: Product) => void;
  onQuickView: (p: Product) => void;
  onToggleWish: (id: number) => void;
}

type SortKey = "default" | "popular" | "bestseller" | "newest" | "price-asc" | "price-desc";

const SORTS: { key: SortKey; label: string }[] = [
  { key: "default", label: "مرتب‌سازی پیش‌فرض" },
  { key: "popular", label: "محبوب‌ترین" },
  { key: "bestseller", label: "پرفروش‌ترین" },
  { key: "newest", label: "جدیدترین" },
  { key: "price-asc", label: "قیمت: کم به زیاد" },
  { key: "price-desc", label: "قیمت: زیاد به کم" },
];

const MAX_PRICE = 200_000_000;
const MIN_PRICE = 5_000_000;

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!checked)} className="flex w-full items-center justify-between py-2 text-sm font-semibold text-ink-800">
      {label}
      <span className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 ${checked ? "bg-gold-500" : "bg-ink-900/15"}`}>
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all duration-300 ${checked ? "right-[22px]" : "right-0.5"}`}
        />
      </span>
    </button>
  );
}

export default function Shop({ category, onCategoryChange, query, wishlist, onAdd, onQuickView, onToggleWish }: Props) {
  const [sort, setSort] = useState<SortKey>("default");
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE);
  const [onlySale, setOnlySale] = useState(false);
  const [onlyNew, setOnlyNew] = useState(false);
  const [onlyBest, setOnlyBest] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const hasFilters = category !== "all" || maxPrice < MAX_PRICE || onlySale || onlyNew || onlyBest || query.trim() !== "";

  const reset = () => {
    onCategoryChange("all");
    setMaxPrice(MAX_PRICE);
    setOnlySale(false);
    setOnlyNew(false);
    setOnlyBest(false);
  };

  const filtered = useMemo(() => {
    let list = PRODUCTS.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (p.price > maxPrice) return false;
      if (onlySale && !p.oldPrice) return false;
      if (onlyNew && !p.isNew) return false;
      if (onlyBest && p.badge !== "bestseller") return false;
      if (query.trim() && !p.name.includes(query.trim())) return false;
      return true;
    });
    switch (sort) {
      case "popular":
        list = [...list].sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
        break;
      case "bestseller":
        list = [...list].sort((a, b) => b.sales - a.sales);
        break;
      case "newest":
        list = [...list].sort((a, b) => Number(b.isNew) - Number(a.isNew) || b.id - a.id);
        break;
      case "price-asc":
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list = [...list].sort((a, b) => b.price - a.price);
        break;
    }
    return list;
  }, [category, maxPrice, onlySale, onlyNew, onlyBest, sort, query]);

  const countOf = (key: CategoryKey) => (key === "all" ? PRODUCTS.length : PRODUCTS.filter((p) => p.category === key).length);
  const fill = ((maxPrice - MIN_PRICE) / (MAX_PRICE - MIN_PRICE)) * 100;

  const FilterPanel = (
    <div className="space-y-5">
      {/* categories */}
      <div className="rounded-3xl border border-ink-900/5 bg-white p-5 shadow-sm">
        <h4 className="mb-4 flex items-center gap-2 text-sm font-black text-ink-900">
          <span className="h-4 w-1 rounded-full bg-gold-500" />
          دسته‌بندی محصولات
        </h4>
        <ul className="space-y-1">
          {[{ key: "all" as CategoryKey, label: "همه محصولات" }, ...CATEGORIES.map((c) => ({ key: c.key, label: c.label }))].map(
            (c) => (
              <li key={c.key}>
                <button
                  onClick={() => onCategoryChange(c.key)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                    category === c.key ? "bg-gold-500/15 text-gold-700" : "text-ink-700 hover:bg-cream-100"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className={`grid h-4.5 w-4.5 place-items-center rounded-md border transition ${
                        category === c.key ? "border-gold-500 bg-gold-500 text-white" : "border-ink-900/20 bg-white"
                      }`}
                    >
                      {category === c.key && <Check className="h-3 w-3" strokeWidth={3.5} />}
                    </span>
                    {c.label}
                  </span>
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${category === c.key ? "bg-gold-500 text-white" : "bg-cream-100 text-ink-400"}`}>
                    {faNum(countOf(c.key))}
                  </span>
                </button>
              </li>
            )
          )}
        </ul>
      </div>

      {/* price */}
      <div className="rounded-3xl border border-ink-900/5 bg-white p-5 shadow-sm">
        <h4 className="mb-4 flex items-center gap-2 text-sm font-black text-ink-900">
          <span className="h-4 w-1 rounded-full bg-gold-500" />
          فیلتر بر اساس قیمت
        </h4>
        <input
          type="range"
          min={MIN_PRICE}
          max={MAX_PRICE}
          step={1_000_000}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="gold-range w-full"
          style={{ "--fill": `${fill}%` } as React.CSSProperties}
          aria-label="حداکثر قیمت"
        />
        <div className="mt-3 flex items-center justify-between text-[11px] font-semibold text-ink-400">
          <span>{faNum(MIN_PRICE)} تومان</span>
          <span>{faNum(MAX_PRICE)} تومان</span>
        </div>
        <p className="mt-3 rounded-xl bg-cream-100 px-3 py-2.5 text-center text-xs font-bold text-ink-800">
          حداکثر قیمت: <span className="text-gold-700">{faNum(maxPrice)} تومان</span>
        </p>
      </div>

      {/* status toggles */}
      <div className="rounded-3xl border border-ink-900/5 bg-white p-5 shadow-sm">
        <h4 className="mb-2 flex items-center gap-2 text-sm font-black text-ink-900">
          <span className="h-4 w-1 rounded-full bg-gold-500" />
          وضعیت کالا
        </h4>
        <div className="divide-y divide-dashed divide-ink-900/8">
          <Toggle label="فقط کالاهای تخفیف‌دار" checked={onlySale} onChange={setOnlySale} />
          <Toggle label="فقط محصولات جدید" checked={onlyNew} onChange={setOnlyNew} />
          <Toggle label="فقط پرفروش‌ترین‌ها" checked={onlyBest} onChange={setOnlyBest} />
        </div>
      </div>

      {hasFilters && (
        <button
          onClick={reset}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-wine-600/30 bg-wine-600/5 py-3 text-sm font-bold text-wine-600 transition hover:bg-wine-600 hover:text-white"
        >
          <RotateCcw className="h-4 w-4" />
          حذف همه فیلترها
        </button>
      )}

      {/* sidebar banner */}
      <div className="relative overflow-hidden rounded-3xl bg-ink-900 p-6 text-cream-50">
        <div className="pattern-lattice absolute inset-0 opacity-70" />
        <div className="relative">
          <p className="text-[11px] font-bold text-gold-400">خرید اقساطی</p>
          <p className="mt-2 text-lg font-black leading-7">طلا بخر، در ۱۲ قسط پرداخت کن</p>
          <p className="mt-1.5 text-xs leading-5 text-cream-100/70">بدون بهره، با چک یا سفته — ویژه خریدهای بالای ۲۰ میلیون تومان</p>
          <button className="mt-4 rounded-full bg-gradient-to-l from-gold-400 to-gold-600 px-5 py-2.5 text-xs font-black text-ink-950 shadow-lg shadow-gold-900/40 transition hover:brightness-110">
            شرایط اقساط
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <section id="shop" className="relative scroll-mt-32 bg-cream-100/60 py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* heading */}
        <div className="mb-10 text-center">
          <p className="flex items-center justify-center gap-2 text-xs font-bold tracking-wide text-gold-600">
            <span className="h-px w-8 bg-gold-500" />
            فروشگاه زرّین
            <span className="h-px w-8 bg-gold-500" />
          </p>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-ink-950 sm:text-4xl">
            ویترین <span className="text-gold-gradient">طلا و جواهر</span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-ink-500">
            قیمت‌ها بر اساس نرخ لحظه‌ای طلای ۱۸ عیار محاسبه و هر ساعت به‌روزرسانی می‌شوند؛ همه کالاها با فاکتور رسمی ارسال می‌گردند.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
          {/* sidebar desktop */}
          <aside className="hidden lg:block">
            <div className="sticky top-40">{FilterPanel}</div>
          </aside>

          {/* content */}
          <div className="min-w-0">
            {/* toolbar */}
            <div className="mb-6 flex flex-wrap items-center gap-3 rounded-3xl border border-ink-900/5 bg-white px-4 py-3 shadow-sm">
              <button
                onClick={() => setFiltersOpen(true)}
                className="flex items-center gap-2 rounded-full border border-ink-900/10 px-4 py-2.5 text-sm font-bold text-ink-800 lg:hidden"
              >
                <SlidersHorizontal className="h-4 w-4 text-gold-600" />
                فیلترها
                {hasFilters && <span className="h-2 w-2 rounded-full bg-wine-600" />}
              </button>

              <p className="text-sm text-ink-500">
                نمایش <b className="text-ink-900">{faNum(filtered.length)}</b> از <b className="text-ink-900">{faNum(PRODUCTS.length)}</b> محصول
                {query.trim() && (
                  <>
                    {" "}
                    برای «<b className="text-gold-700">{query}</b>»
                  </>
                )}
              </p>

              <div className="relative ms-auto">
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortKey)}
                  className="h-11 cursor-pointer appearance-none rounded-full border border-ink-900/10 bg-cream-50 ps-4 pe-10 text-sm font-bold text-ink-800 outline-none transition focus:border-gold-500/60"
                  aria-label="مرتب‌سازی محصولات"
                >
                  {SORTS.map((s) => (
                    <option key={s.key} value={s.key}>
                      {s.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
              </div>
            </div>

            {/* active category chips (mobile quick filter) */}
            <div className="mb-6 flex gap-2 overflow-x-auto pb-1 no-scrollbar lg:hidden">
              {[{ key: "all" as CategoryKey, label: "همه" }, ...CATEGORIES.map((c) => ({ key: c.key, label: c.label }))].map((c) => (
                <button
                  key={c.key}
                  onClick={() => onCategoryChange(c.key)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
                    category === c.key ? "bg-ink-900 text-gold-300 shadow-lg" : "bg-white text-ink-700 ring-1 ring-ink-900/10"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            {/* grid */}
            {filtered.length > 0 ? (
              <div className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 xl:grid-cols-3">
                {filtered.map((p, i) => (
                  <div key={p.id} className="animate-fade-up" style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}>
                    <ProductCard product={p} wished={wishlist.has(p.id)} onAdd={onAdd} onQuickView={onQuickView} onToggleWish={onToggleWish} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center rounded-3xl border border-dashed border-ink-900/15 bg-white/60 px-6 py-20 text-center">
                <span className="grid h-20 w-20 place-items-center rounded-full bg-cream-100 text-gold-600">
                  <PackageSearch className="h-9 w-9" strokeWidth={1.5} />
                </span>
                <h3 className="mt-5 text-lg font-black text-ink-900">محصولی یافت نشد!</h3>
                <p className="mt-2 max-w-sm text-sm leading-7 text-ink-500">
                  متأسفانه کالایی با فیلترهای انتخابی شما وجود ندارد. لطفاً فیلترها را تغییر دهید یا همه محصولات را مشاهده کنید.
                </p>
                <button
                  onClick={reset}
                  className="mt-6 rounded-full bg-ink-900 px-6 py-3 text-sm font-bold text-cream-50 transition hover:bg-ink-800"
                >
                  مشاهده همه محصولات
                </button>
              </div>
            )}

            {/* pagination visual */}
            {filtered.length > 0 && (
              <div className="mt-10 flex items-center justify-center gap-2">
                {[1, 2, 3].map((n) => (
                  <button
                    key={n}
                    className={`grid h-11 w-11 place-items-center rounded-full text-sm font-black transition ${
                      n === 1 ? "bg-ink-900 text-gold-300 shadow-lg" : "bg-white text-ink-600 ring-1 ring-ink-900/10 hover:ring-gold-500/50"
                    }`}
                  >
                    {faNum(n)}
                  </button>
                ))}
                <span className="px-1 text-ink-400">…</span>
                <button className="grid h-11 w-11 place-items-center rounded-full bg-white text-sm font-black text-ink-600 ring-1 ring-ink-900/10 transition hover:ring-gold-500/50">
                  {faNum(8)}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* mobile filters drawer */}
      <div className={`fixed inset-0 z-50 overflow-hidden lg:hidden ${filtersOpen ? "" : "pointer-events-none"}`}>
        <div
          onClick={() => setFiltersOpen(false)}
          className={`absolute inset-0 bg-ink-950/50 backdrop-blur-sm transition-opacity duration-300 ${filtersOpen ? "opacity-100" : "opacity-0"}`}
        />
        <aside
          className={`absolute inset-y-0 right-0 w-85 max-w-[88vw] overflow-y-auto bg-cream-50 p-5 shadow-2xl transition-transform duration-400 ${
            filtersOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="mb-5 flex items-center justify-between">
            <b className="flex items-center gap-2 text-base font-black text-ink-900">
              <SlidersHorizontal className="h-5 w-5 text-gold-600" />
              فیلترهای فروشگاه
            </b>
            <button
              onClick={() => setFiltersOpen(false)}
              className="grid h-9 w-9 place-items-center rounded-full border border-ink-900/10 text-ink-700"
              aria-label="بستن فیلترها"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          {FilterPanel}
          <button
            onClick={() => setFiltersOpen(false)}
            className="sticky bottom-0 mt-5 w-full rounded-full bg-ink-900 py-3.5 text-sm font-bold text-cream-50 shadow-xl"
          >
            مشاهده {faNum(filtered.length)} محصول
          </button>
        </aside>
      </div>
    </section>
  );
}
