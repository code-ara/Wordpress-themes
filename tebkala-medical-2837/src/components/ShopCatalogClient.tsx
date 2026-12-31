"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import ProductCard, { ProductCardItem } from "./ProductCard";
import { toPersianDigits } from "@/lib/format";
import {
  SlidersHorizontal,
  Search,
  RotateCcw,
  Loader2,
  PackageX,
  Check,
} from "lucide-react";

type CategoryOption = {
  id: number;
  name: string;
  slug: string;
  productCount: number;
};

export default function ShopCatalogClient({
  initialCategories,
  initialBrands,
}: {
  initialCategories: CategoryOption[];
  initialBrands: string[];
}) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "all");
  const [brand, setBrand] = useState(searchParams.get("brand") || "all");
  const [inStock, setInStock] = useState(searchParams.get("inStock") === "true");
  const [onSale, setOnSale] = useState(searchParams.get("onSale") === "true");
  const [sort, setSort] = useState(searchParams.get("sort") || "bestselling");
  const [maxPrice, setMaxPrice] = useState<string>(
    searchParams.get("maxPrice") || ""
  );

  const [products, setProducts] = useState<ProductCardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Sync if URL changes externally (e.g., clicking a navbar category)
  useEffect(() => {
    setSearch(searchParams.get("search") || "");
    setCategory(searchParams.get("category") || "all");
    setBrand(searchParams.get("brand") || "all");
    setInStock(searchParams.get("inStock") === "true");
    setOnSale(searchParams.get("onSale") === "true");
    setSort(searchParams.get("sort") || "bestselling");
    setMaxPrice(searchParams.get("maxPrice") || "");
  }, [searchParams]);

  const fetchFiltered = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set("search", search.trim());
      if (category && category !== "all") qs.set("category", category);
      if (brand && brand !== "all") qs.set("brand", brand);
      if (inStock) qs.set("inStock", "true");
      if (onSale) qs.set("onSale", "true");
      if (sort) qs.set("sort", sort);
      if (maxPrice) qs.set("maxPrice", maxPrice);

      const res = await fetch(`/api/products?${qs.toString()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, [search, category, brand, inStock, onSale, sort, maxPrice]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchFiltered();
    }, 150);
    return () => clearTimeout(timer);
  }, [fetchFiltered]);

  const resetFilters = () => {
    setSearch("");
    setCategory("all");
    setBrand("all");
    setInStock(false);
    setOnSale(false);
    setSort("bestselling");
    setMaxPrice("");
    router.replace("/shop");
  };

  const activeCategoryName =
    category === "all"
      ? "همه محصولات تجهیزات پزشکی"
      : initialCategories.find((c) => c.slug === category)?.name ||
        "فروشگاه طب‌کالا";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Breadcrumb + Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs text-slate-500 mb-1.5">
            خانه / فروشگاه /{" "}
            <span className="text-teal-700 font-bold">{activeCategoryName}</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900">
            {activeCategoryName}
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setMobileFilterOpen((v) => !v)}
            className="lg:hidden px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4 text-teal-700" />
            <span>فیلترها</span>
          </button>

          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-1.5">
            <span className="text-xs text-slate-500 shrink-0">مرتب‌سازی:</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="text-xs font-bold text-slate-800 bg-transparent outline-none py-1 cursor-pointer"
            >
              <option value="bestselling">پرفروش‌ترین</option>
              <option value="newest">جدیدترین</option>
              <option value="price_asc">ارزان‌ترین</option>
              <option value="price_desc">گران‌ترین</option>
              <option value="discount">بیشترین تخفیف</option>
              <option value="rating">بیشترین امتیاز</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* WooCommerce Filter Sidebar */}
        <aside
          className={`lg:col-span-3 space-y-4 ${
            mobileFilterOpen ? "block" : "hidden lg:block"
          }`}
        >
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-5 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
                <SlidersHorizontal className="w-4 h-4 text-teal-700" />
                <span>فیلتر کالاهای پزشکی</span>
              </div>
              <button
                onClick={resetFilters}
                className="text-xs text-slate-500 hover:text-red-600 inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>پاک‌سازی</span>
              </button>
            </div>

            {/* Search */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                جستجو در نام یا کد کالا
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="مثلاً: فشارسنج، نبولایزر..."
                  className="w-full h-10 pr-3 pl-9 rounded-xl bg-slate-50 border border-slate-200 text-xs outline-none focus:border-teal-600 focus:bg-white"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-3" />
              </div>
            </div>

            {/* Categories */}
            <div>
              <div className="text-xs font-bold text-slate-700 mb-2.5">
                دسته‌بندی تخصصی
              </div>
              <div className="space-y-1">
                <button
                  onClick={() => setCategory("all")}
                  className={`w-full text-right px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                    category === "all"
                      ? "bg-teal-50 text-teal-800 border border-teal-200"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <span>همه دسته‌بندی‌ها</span>
                  {category === "all" && <Check className="w-3.5 h-3.5" />}
                </button>
                {initialCategories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setCategory(cat.slug)}
                    className={`w-full text-right px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                      category === cat.slug
                        ? "bg-teal-50 text-teal-800 border border-teal-200"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span className="truncate">{cat.name}</span>
                    <span className="text-[11px] opacity-70">
                      {toPersianDigits(cat.productCount)}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Brand */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                برند سازنده
              </label>
              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 outline-none focus:border-teal-600 cursor-pointer"
              >
                <option value="all">همه برندهای معتبر</option>
                {initialBrands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            {/* Max Price */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                محدوده بودجه (سقف قیمت)
              </label>
              <select
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 outline-none focus:border-teal-600 cursor-pointer"
              >
                <option value="">بدون محدودیت قیمت</option>
                <option value="2000000">تا ۲ میلیون تومان</option>
                <option value="5000000">تا ۵ میلیون تومان</option>
                <option value="10000000">تا ۱۰ میلیون تومان</option>
                <option value="20000000">تا ۲۰ میلیون تومان</option>
              </select>
            </div>

            {/* Toggles */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-xs font-bold text-slate-700">
                  فقط کالاهای موجود در انبار
                </span>
                <input
                  type="checkbox"
                  checked={inStock}
                  onChange={(e) => setInStock(e.target.checked)}
                  className="w-4 h-4 accent-teal-700 rounded cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-xs font-bold text-red-600">
                  فقط کالاهای دارای تخفیف ویژه
                </span>
                <input
                  type="checkbox"
                  checked={onSale}
                  onChange={(e) => setOnSale(e.target.checked)}
                  className="w-4 h-4 accent-red-500 rounded cursor-pointer"
                />
              </label>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          <div className="mb-4 flex items-center justify-between text-xs text-slate-500 bg-white border border-slate-200/80 rounded-xl px-4 py-2.5">
            <span>
              نمایش{" "}
              <strong className="text-slate-900">
                {toPersianDigits(products.length)}
              </strong>{" "}
              محصول پزشکی
            </span>
            {(category !== "all" || brand !== "all" || onSale || inStock || search) && (
              <button
                onClick={resetFilters}
                className="text-teal-700 font-bold hover:underline cursor-pointer"
              >
                حذف همه فیلترها
              </button>
            )}
          </div>

          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center text-slate-400">
              <Loader2 className="w-8 h-8 animate-spin text-teal-700 mb-3" />
              <span className="text-sm font-medium">
                در حال بارگذاری تجهیزات پزشکی...
              </span>
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 py-16 px-6 text-center">
              <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
                <PackageX className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-slate-800 text-base mb-1">
                محصولی مطابق با فیلترهای شما یافت نشد
              </h3>
              <p className="text-sm text-slate-500 mb-5">
                فیلترها را تغییر دهید یا جستجوی دیگری امتحان کنید.
              </p>
              <button
                onClick={resetFilters}
                className="px-5 py-2.5 rounded-xl bg-teal-700 text-white text-xs font-bold hover:bg-teal-800 cursor-pointer"
              >
                نمایش همه محصولات فروشگاه
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
