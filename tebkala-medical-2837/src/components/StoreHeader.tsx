"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCart } from "./CartContext";
import { formatToman, toPersianDigits } from "@/lib/format";
import {
  Search,
  ShoppingCart,
  PhoneCall,
  LayoutDashboard,
  PackageSearch,
  Menu,
  X,
  ChevronDown,
  ShieldCheck,
  Activity,
  Wind,
  Droplet,
  Accessibility,
  Stethoscope,
  ShieldPlus,
  Flame,
  BookOpen,
  Store,
} from "lucide-react";

type SearchHit = {
  id: number;
  title: string;
  slug: string;
  brand: string;
  price: number;
  salePrice: number | null;
  imageUrl: string;
};

type CategoryLink = {
  slug: string;
  name: string;
  icon: string;
};

const NAV_CATEGORIES: CategoryLink[] = [
  { slug: "diagnostic-devices", name: "تجهیزات تشخیصی و فشارسنج", icon: "Activity" },
  { slug: "respiratory-care", name: "تنفسی و اکسیژن‌تراپی", icon: "Wind" },
  { slug: "glucometer-lab", name: "قند خون و آزمایشگاهی", icon: "Droplet" },
  { slug: "orthopedic-rehab", name: "ارتوپدی و توانبخشی", icon: "Accessibility" },
  { slug: "clinic-equipment", name: "تجهیزات مطب و معاینه", icon: "Stethoscope" },
  { slug: "medical-consumables", name: "ملزومات مصرفی و پانسمان", icon: "ShieldPlus" },
];

function CategoryIcon({ name, className }: { name: string; className?: string }) {
  switch (name) {
    case "Activity":
      return <Activity className={className} />;
    case "Wind":
      return <Wind className={className} />;
    case "Droplet":
      return <Droplet className={className} />;
    case "Accessibility":
      return <Accessibility className={className} />;
    case "Stethoscope":
      return <Stethoscope className={className} />;
    default:
      return <ShieldPlus className={className} />;
  }
}

export default function StoreHeader() {
  const { totalCount, subtotal, openDrawer } = useCart();
  const pathname = usePathname();
  const router = useRouter();

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchHit[]>([]);
  const [searching, setSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `/api/products?search=${encodeURIComponent(trimmed)}&limit=6`
        );
        if (res.ok) {
          const data = await res.json();
          setResults(data.products ?? []);
          setShowDropdown(true);
        }
      } catch {
        // silent
      } finally {
        setSearching(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowDropdown(false);
    if (query.trim()) {
      router.push(`/shop?search=${encodeURIComponent(query.trim())}`);
    } else {
      router.push("/shop");
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.04)]">
      {/* Top Clinical Utility Bar */}
      <div className="bg-slate-900 text-slate-200 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 truncate">
            <span className="inline-flex items-center gap-1.5 text-teal-300 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>دارای مجوز رسمی اداره کل تجهیزات پزشکی (IMED)</span>
            </span>
            <span className="hidden md:inline text-slate-500">|</span>
            <span className="hidden md:inline text-slate-300">
              ارسال رایگان سفارش‌های بالای ۳ میلیون تومان به سراسر کشور
            </span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <a
              href="tel:02188776655"
              className="hidden sm:inline-flex items-center gap-1.5 hover:text-teal-300 transition-colors"
            >
              <PhoneCall className="w-3.5 h-3.5 text-teal-400" />
              <span dir="ltr" className="font-semibold">
                ۰۲۱-۸۸۷۷۶۶۵۵
              </span>
            </a>
            <Link
              href="/track-order"
              className="hover:text-teal-300 transition-colors inline-flex items-center gap-1"
            >
              <PackageSearch className="w-3.5 h-3.5" />
              <span>پیگیری سفارش</span>
            </Link>
            <Link
              href="/admin"
              className="bg-teal-700/90 hover:bg-teal-600 text-white px-2.5 py-1 rounded-md font-medium inline-flex items-center gap-1.5 transition-colors"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>پیشخوان وردپرس</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Header Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
        {/* Mobile Menu Button + Logo */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden w-10 h-10 rounded-xl border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50 cursor-pointer"
            aria-label="منو"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-teal-600 to-teal-800 text-white flex items-center justify-center shadow-md shadow-teal-700/20 group-hover:scale-[1.03] transition-transform">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-6 h-6"
                stroke="currentColor"
                strokeWidth="2.4"
              >
                <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3z" strokeLinejoin="round" />
              </svg>
            </div>
            <div>
              <div className="text-xl font-black tracking-tight text-slate-900 leading-none">
                طب‌<span className="text-teal-700">کالا</span>
              </div>
              <div className="text-[11px] font-medium text-slate-500 mt-1">
                مرجع تخصصی تجهیزات پزشکی
              </div>
            </div>
          </Link>
        </div>

        {/* Live WooCommerce AJAX Search Bar */}
        <div ref={searchRef} className="hidden md:block flex-1 max-w-xl relative">
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => results.length > 0 && setShowDropdown(true)}
              placeholder="جستجو در کالاهای پزشکی (مثلاً: فشارسنج امرن، اکسیژن‌ساز، لیتمن...)"
              className="w-full h-11 pr-4 pl-12 rounded-xl bg-slate-100/90 border border-slate-200 focus:bg-white focus:border-teal-600 focus:ring-2 focus:ring-teal-600/15 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition-all"
            />
            <button
              type="submit"
              aria-label="جستجو"
              className="absolute left-1.5 top-1.5 h-8 w-9 rounded-lg bg-teal-700 hover:bg-teal-800 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          {/* Instant Search Dropdown */}
          {showDropdown && query.trim().length >= 2 && (
            <div className="absolute top-full right-0 left-0 mt-2 bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden z-50">
              {searching ? (
                <div className="p-4 text-center text-xs text-slate-500">
                  در حال جستجو در انبار کالاها...
                </div>
              ) : results.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-500">
                  کالایی با عبارت «{query}» یافت نشد.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {results.map((item) => (
                    <Link
                      key={item.id}
                      href={`/product/${item.slug}`}
                      onClick={() => setShowDropdown(false)}
                      className="flex items-center gap-3 p-3 hover:bg-teal-50/50 transition-colors"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-12 h-12 rounded-lg object-contain border border-slate-100 bg-white p-1 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-bold text-slate-800 truncate">
                          {item.title}
                        </div>
                        <div className="text-xs text-slate-500">{item.brand}</div>
                      </div>
                      <div className="text-xs font-extrabold text-teal-700 shrink-0">
                        {formatToman(item.salePrice ?? item.price)}
                      </div>
                    </Link>
                  ))}
                  <Link
                    href={`/shop?search=${encodeURIComponent(query.trim())}`}
                    onClick={() => setShowDropdown(false)}
                    className="block text-center py-2.5 text-xs font-bold text-teal-700 bg-slate-50 hover:bg-teal-50"
                  >
                    مشاهده همه نتایج برای «{query}»
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Cart & Quick Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={openDrawer}
            className="flex items-center gap-3 px-3.5 py-2 rounded-xl bg-teal-50 hover:bg-teal-100/80 border border-teal-200/80 text-teal-900 transition-colors cursor-pointer"
          >
            <div className="relative">
              <ShoppingCart className="w-5 h-5 text-teal-700" />
              <span className="absolute -top-2 -right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                {toPersianDigits(totalCount)}
              </span>
            </div>
            <div className="hidden sm:block text-right leading-tight">
              <div className="text-[11px] text-teal-700 font-medium">سبد خرید</div>
              <div className="text-xs font-extrabold text-slate-900">
                {formatToman(subtotal)}
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Primary WooCommerce Navigation Bar */}
      <nav className="hidden lg:block border-t border-slate-100 bg-slate-50/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-12">
          <div className="flex items-center gap-1">
            {/* Mega Menu Trigger */}
            <div
              className="relative"
              onMouseEnter={() => setMegaOpen(true)}
              onMouseLeave={() => setMegaOpen(false)}
            >
              <button
                onClick={() => setMegaOpen((v) => !v)}
                className="h-12 px-4 inline-flex items-center gap-2 bg-teal-700 text-white text-sm font-bold rounded-t-none hover:bg-teal-800 transition-colors cursor-pointer"
              >
                <Menu className="w-4 h-4" />
                <span>دسته‌بندی کالاهای پزشکی</span>
                <ChevronDown className="w-4 h-4 opacity-80" />
              </button>

              {megaOpen && (
                <div className="absolute top-full right-0 w-72 bg-white border border-slate-200 shadow-xl rounded-b-2xl py-2 z-50">
                  {NAV_CATEGORIES.map((cat) => (
                    <Link
                      key={cat.slug}
                      href={`/shop?category=${cat.slug}`}
                      onClick={() => setMegaOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-800 transition-colors"
                    >
                      <CategoryIcon
                        name={cat.icon}
                        className="w-4 h-4 text-teal-600 shrink-0"
                      />
                      <span>{cat.name}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              href="/shop"
              className={`px-3.5 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 transition-colors ${
                pathname === "/shop"
                  ? "text-teal-700 bg-teal-50"
                  : "text-slate-700 hover:text-teal-700 hover:bg-white"
              }`}
            >
              <Store className="w-4 h-4" />
              <span>فروشگاه</span>
            </Link>

            <Link
              href="/shop?onSale=true"
              className="px-3.5 py-2 rounded-lg text-sm font-semibold text-red-600 hover:bg-red-50 inline-flex items-center gap-1.5 transition-colors"
            >
              <Flame className="w-4 h-4" />
              <span>فروش ویژه و تخفیف‌ها</span>
            </Link>

            <Link
              href="/blog"
              className={`px-3.5 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 transition-colors ${
                pathname.startsWith("/blog")
                  ? "text-teal-700 bg-teal-50"
                  : "text-slate-700 hover:text-teal-700 hover:bg-white"
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>مجله سلامت و مقالات</span>
            </Link>

            <Link
              href="/track-order"
              className={`px-3.5 py-2 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 transition-colors ${
                pathname === "/track-order"
                  ? "text-teal-700 bg-teal-50"
                  : "text-slate-700 hover:text-teal-700 hover:bg-white"
              }`}
            >
              <PackageSearch className="w-4 h-4" />
              <span>پیگیری سفارش</span>
            </Link>
          </div>

          <div className="text-xs font-medium text-slate-500 flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>مشاوره خرید کلینیک و مطب: پاسخگویی آنلاین</span>
          </div>
        </div>
      </nav>

      {/* Mobile Search & Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-4">
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجوی تجهیزات پزشکی..."
              className="w-full h-10 pr-3.5 pl-10 rounded-xl bg-slate-100 border border-slate-200 text-sm outline-none focus:border-teal-600"
            />
            <button
              type="submit"
              className="absolute left-1.5 top-1.5 h-7 w-8 rounded-lg bg-teal-700 text-white flex items-center justify-center"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/shop"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2.5 rounded-xl bg-slate-50 text-sm font-bold text-slate-800"
            >
              همه محصولات
            </Link>
            <Link
              href="/shop?onSale=true"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2.5 rounded-xl bg-red-50 text-sm font-bold text-red-700"
            >
              فروش ویژه
            </Link>
            <Link
              href="/blog"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2.5 rounded-xl bg-slate-50 text-sm font-bold text-slate-800"
            >
              مجله سلامت
            </Link>
            <Link
              href="/track-order"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2.5 rounded-xl bg-slate-50 text-sm font-bold text-slate-800"
            >
              پیگیری سفارش
            </Link>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <div className="text-xs font-bold text-slate-400 mb-2">
              دسته‌بندی‌ها
            </div>
            <div className="space-y-1">
              {NAV_CATEGORIES.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/shop?category=${cat.slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2.5 py-2 text-sm text-slate-700"
                >
                  <CategoryIcon name={cat.icon} className="w-4 h-4 text-teal-600" />
                  <span>{cat.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
