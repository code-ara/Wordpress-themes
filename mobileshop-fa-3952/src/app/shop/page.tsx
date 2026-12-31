"use client";
import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { SlidersHorizontal, X, LayoutGrid, List } from "lucide-react";
import { CATEGORIES, formatPrice } from "@/lib/data";
import ProductCard from "@/components/ProductCard";
import CartDrawer from "@/components/CartDrawer";

function ShopInner() {
  const params = useSearchParams();
  const router = useRouter();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [showFilters, setShowFilters] = useState(false);

  const cat = params.get("cat") || "";
  const q = params.get("q") || "";
  const sort = params.get("sort") || "";
  const brand = params.get("brand") || "";
  const min = params.get("min") || "";
  const max = params.get("max") || "";

  useEffect(() => {
    setLoading(true);
    const qs = new URLSearchParams();
    if (cat) qs.set("cat", cat);
    if (q) qs.set("q", q);
    if (sort) qs.set("sort", sort);
    if (brand) qs.set("brand", brand);
    if (min) qs.set("min", min);
    if (max) qs.set("max", max);
    fetch(`/api/products?${qs.toString()}`)
      .then((r) => r.json())
      .then((d) => { setProducts(d.products || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [cat, q, sort, brand, min, max]);

  const setParam = (key: string, val: string) => {
    const next = new URLSearchParams(params.toString());
    if (val) next.set(key, val); else next.delete(key);
    router.push(`/shop?${next.toString()}`);
  };

  const brands = [...new Set(products.map((p) => p.brand))];
  const activeCat = CATEGORIES.find((c) => c.slug === cat);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <CartDrawer />
      <div className="text-xs text-slate-500 mb-2">خانه / فروشگاه {activeCat && <>/ {activeCat.name}</>}</div>
      <h1 className="text-2xl font-black">{activeCat ? activeCat.name : q ? `نتایج جستجو برای «${q}»` : "فروشگاه"}</h1>
      {activeCat && <p className="text-slate-500 text-sm mt-1">{activeCat.description}</p>}

      <div className="flex gap-6 mt-6 items-start">
        {/* Sidebar */}
        <aside className={`${showFilters ? "block" : "hidden"} lg:block w-full lg:w-64 shrink-0 bg-white rounded-2xl border p-4 space-y-5 lg:sticky lg:top-32`}>
          <div className="flex items-center justify-between">
            <span className="font-black flex items-center gap-2"><SlidersHorizontal size={18} /> فیلترها</span>
            <button onClick={() => router.push("/shop")} className="text-xs text-rose-600 font-bold">حذف فیلترها</button>
          </div>
          <div>
            <div className="font-bold text-sm mb-2">دسته‌بندی</div>
            <div className="space-y-1">
              <button onClick={() => setParam("cat", "")} className={`w-full text-right px-3 py-2 rounded-lg text-sm ${!cat ? "bg-orange-50 text-orange-700 font-bold" : "hover:bg-slate-50"}`}>همه محصولات</button>
              {CATEGORIES.map((c) => (
                <button key={c.slug} onClick={() => setParam("cat", c.slug)} className={`w-full text-right px-3 py-2 rounded-lg text-sm ${cat === c.slug ? "bg-orange-50 text-orange-700 font-bold" : "hover:bg-slate-50"}`}>{c.name}</button>
              ))}
            </div>
          </div>
          <div>
            <div className="font-bold text-sm mb-2">برند</div>
            <div className="flex flex-wrap gap-2">
              {brands.map((b) => (
                <button key={b} onClick={() => setParam("brand", brand === b ? "" : b)} className={`px-3 py-1.5 rounded-full text-xs border ${brand === b ? "bg-slate-900 text-white" : "hover:border-orange-400"}`}>{b}</button>
              ))}
            </div>
          </div>
          <div>
            <div className="font-bold text-sm mb-2">محدوده قیمت</div>
            <div className="flex gap-2">
              <input type="number" placeholder="از" value={min} onChange={(e) => setParam("min", e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm" />
              <input type="number" placeholder="تا" value={max} onChange={(e) => setParam("max", e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm" />
            </div>
            <div className="text-xs text-slate-400 mt-1">به تومان</div>
          </div>
          <div>
            <div className="font-bold text-sm mb-2">مرتب‌سازی</div>
            <select value={sort} onChange={(e) => setParam("sort", e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm">
              <option value="">جدیدترین</option>
              <option value="cheap">ارزان‌ترین</option>
              <option value="expensive">گران‌ترین</option>
              <option value="rating">محبوب‌ترین</option>
              <option value="discount">بیشترین تخفیف</option>
            </select>
          </div>
        </aside>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="bg-white rounded-2xl border p-3 flex items-center justify-between mb-4">
            <button onClick={() => setShowFilters(!showFilters)} className="lg:hidden flex items-center gap-2 text-sm font-bold border px-3 py-2 rounded-lg">
              {showFilters ? <X size={16} /> : <SlidersHorizontal size={16} />} فیلترها
            </button>
            <span className="text-sm text-slate-500">{loading ? "در حال بارگذاری..." : `${products.length} محصول`}</span>
            <div className="flex items-center gap-2">
              <select value={sort} onChange={(e) => setParam("sort", e.target.value)} className="border rounded-lg px-3 py-2 text-sm hidden sm:block">
                <option value="">مرتب‌سازی: جدیدترین</option>
                <option value="cheap">ارزان‌ترین</option>
                <option value="expensive">گران‌ترین</option>
                <option value="rating">محبوب‌ترین</option>
                <option value="discount">بیشترین تخفیف</option>
              </select>
              <button onClick={() => setView("grid")} className={`p-2 rounded-lg border ${view === "grid" ? "bg-slate-900 text-white" : ""}`}><LayoutGrid size={16} /></button>
              <button onClick={() => setView("list")} className={`p-2 rounded-lg border ${view === "list" ? "bg-slate-900 text-white" : ""}`}><List size={16} /></button>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => <div key={i} className="bg-white rounded-2xl border h-72 animate-pulse" />)}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white rounded-2xl border p-16 text-center text-slate-500">
              <p className="font-bold text-lg">محصولی یافت نشد</p>
              <p className="text-sm mt-2">فیلترها را تغییر دهید یا عبارت دیگری جستجو کنید.</p>
            </div>
          ) : view === "grid" ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {products.map((p) => <ProductCard key={p.id} p={p} />)}
            </div>
          ) : (
            <div className="space-y-3">
              {products.map((p) => (
                <div key={p.id} className="bg-white rounded-2xl border p-3 flex gap-4">
                  <img src={p.image} className="w-28 h-28 object-cover rounded-xl" alt={p.name} />
                  <div className="flex-1">
                    <div className="font-bold">{p.name}</div>
                    <div className="text-xs text-slate-500 mt-1">{p.brand} • امتیاز {p.rating} • {p.reviewsCount} دیدگاه</div>
                    <div className="text-orange-600 font-black mt-2">{formatPrice(p.price)}</div>
                  </div>
                  <a href={`/product/${p.slug}`} className="self-center bg-slate-900 text-white px-4 py-2 rounded-xl text-sm font-bold">مشاهده</a>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ShopPage() {
  return <Suspense><ShopInner /></Suspense>;
}
