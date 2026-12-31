"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Search, SlidersHorizontal, X, ChevronDown } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { products, categories, brands } from "@/lib/catalog";
import { toFa } from "@/lib/format";

function ShopInner() {
  const sp = useSearchParams();
  const initCat = sp.get("category") ?? "";
  const initBrand = sp.get("brand") ?? "";
  const initSearch = sp.get("search") ?? "";
  const initFilter = sp.get("filter") ?? "";

  const [cat, setCat] = useState(initCat);
  const [brand, setBrand] = useState(initBrand);
  const [q, setQ] = useState(initSearch);
  const [sort, setSort] = useState("popular");
  const [onlySale, setOnlySale] = useState(initFilter === "amazing");
  const [onlyStock, setOnlyStock] = useState(false);
  const [maxPrice, setMaxPrice] = useState(300000000);
  const [mobileFilters, setMobileFilters] = useState(false);

  const filtered = useMemo(() => {
    let list = [...products];
    if (cat) list = list.filter((p) => p.categorySlug === cat);
    if (brand) list = list.filter((p) => p.brandSlug === brand);
    if (q) list = list.filter((p) => (p.name + p.shortDesc + p.brandName).includes(q));
    if (onlySale) list = list.filter((p) => p.comparePrice && p.comparePrice > p.price);
    if (onlyStock) list = list.filter((p) => p.stock > 0);
    list = list.filter((p) => p.price <= maxPrice);
    switch (sort) {
      case "cheap": list.sort((a, b) => a.price - b.price); break;
      case "expensive": list.sort((a, b) => b.price - a.price); break;
      case "rating": list.sort((a, b) => b.rating - a.rating); break;
      case "new": list.sort((a, b) => Number(b.isNew ?? false) - Number(a.isNew ?? false)); break;
      default: list.sort((a, b) => b.soldCount - a.soldCount);
    }
    return list;
  }, [cat, brand, q, sort, onlySale, onlyStock, maxPrice]);

  const filters = (
    <div className="space-y-5">
      <div>
        <h4 className="font-black text-sm mb-3">دسته‌بندی</h4>
        <div className="space-y-1">
          <button onClick={() => setCat("")} className={`w-full text-right px-3 py-2.5 rounded-xl text-[13px] font-bold transition ${!cat ? "bg-[#0b3b46] text-white" : "hover:bg-slate-100"}`}>همه کالاها</button>
          {categories.map((c) => (
            <button key={c.slug} onClick={() => setCat(c.slug === cat ? "" : c.slug)} className={`w-full flex justify-between items-center px-3 py-2.5 rounded-xl text-[13px] font-bold transition ${cat === c.slug ? "bg-teal-600 text-white" : "hover:bg-slate-100"}`}>
              <span>{c.name}</span><span className={`text-[11px] ${cat === c.slug ? "text-teal-100" : "text-slate-400"}`}>{toFa(c.count)}</span>
            </button>
          ))}
        </div>
      </div>
      <div>
        <h4 className="font-black text-sm mb-3">برند</h4>
        <div className="flex flex-wrap gap-2">
          {brands.map((b) => (
            <button key={b.slug} onClick={() => setBrand(brand === b.slug ? "" : b.slug)} className={`px-3.5 py-2 rounded-xl text-[12.5px] font-bold border transition ${brand === b.slug ? "bg-slate-900 text-white border-slate-900" : "bg-white border-slate-200 hover:border-teal-400"}`}>{b.name}</button>
          ))}
        </div>
      </div>
      <div>
        <h4 className="font-black text-sm mb-3">سقف قیمت: <span className="text-teal-700">{toFa(Math.round(maxPrice / 1000000))} میلیون</span></h4>
        <input type="range" min={200000} max={300000000} step={500000} value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} className="w-full accent-teal-600" dir="ltr" />
      </div>
      <div className="space-y-2.5 text-[13px] font-bold">
        <label className="flex items-center gap-2.5 cursor-pointer"><input type="checkbox" checked={onlySale} onChange={(e) => setOnlySale(e.target.checked)} className="w-4.5 h-4.5 accent-rose-500 w-4 h-4" /> فقط کالاهای تخفیف‌دار</label>
        <label className="flex items-center gap-2.5 cursor-pointer"><input type="checkbox" checked={onlyStock} onChange={(e) => setOnlyStock(e.target.checked)} className="w-4 h-4 accent-teal-600" /> فقط موجود</label>
      </div>
      {(cat || brand || onlySale || q) && (
        <button onClick={() => { setCat(""); setBrand(""); setOnlySale(false); setQ(""); setMaxPrice(300000000); }} className="w-full py-2.5 rounded-xl bg-rose-50 text-rose-700 font-bold text-[13px]">حذف همه فیلترها ✕</button>
      )}
      <div className="rounded-2xl bg-gradient-to-br from-teal-600 to-cyan-700 text-white p-5 text-center">
        <p className="font-black text-sm">نیاز به مشاوره دارید؟</p>
        <p className="text-[12px] text-teal-100 mt-1">مهندس پزشکی پاسخگوست</p>
        <a href="tel:02191009000" className="block mt-3 py-2.5 rounded-xl bg-white text-teal-800 font-black text-sm" dir="ltr">021-9100 9000</a>
      </div>
    </div>
  );

  return (
    <>
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-6">
        <div className="flex items-center gap-2 text-[12.5px] text-slate-400 font-semibold mb-4">
          <Link href="/" className="hover:text-teal-700">خانه</Link> / <span className="text-slate-700">فروشگاه</span>
          {cat && <> / <span className="text-teal-700">{categories.find((c) => c.slug === cat)?.name}</span></>}
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <aside className="hidden md:block w-72 shrink-0"><div className="bg-white rounded-3xl border border-slate-100 p-5 sticky top-36">{filters}</div></aside>

          <div className="flex-1">
            <div className="bg-white rounded-2xl border border-slate-100 p-3 flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="جستجو در نتایج…" className="w-full h-11 rounded-xl bg-slate-100 pr-10 pl-3 text-sm outline-none focus:ring-2 ring-teal-400" />
                <Search size={17} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              </div>
              <div className="relative">
                <select value={sort} onChange={(e) => setSort(e.target.value)} className="h-11 rounded-xl bg-slate-100 text-[13px] font-bold pr-4 pl-9 outline-none appearance-none cursor-pointer">
                  <option value="popular">پرفروش‌ترین</option>
                  <option value="cheap">ارزان‌ترین</option>
                  <option value="expensive">گران‌ترین</option>
                  <option value="rating">بالاترین امتیاز</option>
                  <option value="new">جدیدترین</option>
                </select>
                <ChevronDown size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>
              <button onClick={() => setMobileFilters(true)} className="md:hidden h-11 px-4 rounded-xl bg-slate-900 text-white text-[13px] font-bold flex items-center gap-1.5"><SlidersHorizontal size={16} /> فیلتر</button>
            </div>

            <p className="text-[13px] text-slate-500 font-semibold my-4">{toFa(filtered.length)} کالا یافت شد {onlySale && <span className="text-rose-600 font-black">• شگفت‌انگیزها</span>}</p>

            {filtered.length === 0 ? (
              <div className="bg-white rounded-3xl p-14 text-center text-slate-400">
                <p className="font-black text-slate-600 text-lg">کالایی پیدا نشد 😕</p>
                <p className="text-sm mt-2">فیلترها را تغییر دهید یا عبارت دیگری جستجو کنید</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                {filtered.map((p) => <ProductCard key={p.slug} p={p} />)}
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />

      {mobileFilters && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileFilters(false)} />
          <div className="absolute bottom-0 right-0 left-0 max-h-[85vh] overflow-y-auto bg-white rounded-t-3xl p-5">
            <div className="flex justify-between items-center mb-4">
              <span className="font-black">فیلترها</span>
              <button onClick={() => setMobileFilters(false)} className="p-2 rounded-lg bg-slate-100"><X size={18} /></button>
            </div>
            {filters}
            <button onClick={() => setMobileFilters(false)} className="w-full mt-4 py-3.5 rounded-2xl bg-teal-600 text-white font-black text-sm">اعمال فیلتر • {toFa(filtered.length)} کالا</button>
          </div>
        </div>
      )}
    </>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center font-bold">در حال بارگذاری فروشگاه…</div>}>
      <ShopInner />
    </Suspense>
  );
}
