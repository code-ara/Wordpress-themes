"use client";

import Link from "next/link";
import { useState } from "react";
import { Gem, Search, ShoppingBag, Phone, Menu, X, Home, Store, Calculator, ShieldCheck } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { CATEGORIES } from "@/lib/shop";

export default function Header({ search, setSearch }: { search: string; setSearch: (s: string) => void }) {
  const { count, openCart } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-amber-900/10 bg-[#fffdf8]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
        <button className="lg:hidden rounded-lg p-2 hover:bg-amber-50" onClick={() => setMobileOpen(!mobileOpen)} aria-label="منو">
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>

        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 via-amber-500 to-amber-700 text-white shadow-lg shadow-amber-500/30">
            <Gem className="h-6 w-6" />
          </span>
          <span className="leading-tight">
            <span className="block text-xl font-black tracking-tight text-stone-900">طلای آریا</span>
            <span className="block text-[11px] font-medium text-amber-700">ARIA GOLD GALLERY</span>
          </span>
        </Link>

        <div className="relative mx-2 hidden flex-1 md:block max-w-md">
          <Search className="absolute right-3 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-stone-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجو در محصولات… (گردنبند، انگشتر، …)"
            className="w-full rounded-full border border-stone-200 bg-white py-2.5 pr-10 pl-4 text-sm outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-100"
          />
        </div>

        <nav className="mr-auto hidden items-center gap-1 lg:flex text-sm font-medium">
          <Link href="/" className="flex items-center gap-1.5 rounded-full px-3 py-2 text-stone-700 hover:bg-amber-50 hover:text-amber-800">
            <Home className="h-4 w-4" /> خانه
          </Link>
          <Link href="/#shop" className="flex items-center gap-1.5 rounded-full px-3 py-2 text-stone-700 hover:bg-amber-50 hover:text-amber-800">
            <Store className="h-4 w-4" /> فروشگاه
          </Link>
          <Link href="/#calculator" className="flex items-center gap-1.5 rounded-full px-3 py-2 text-stone-700 hover:bg-amber-50 hover:text-amber-800">
            <Calculator className="h-4 w-4" /> محاسبه‌گر طلا
          </Link>
          <Link href="/#trust" className="flex items-center gap-1.5 rounded-full px-3 py-2 text-stone-700 hover:bg-amber-50 hover:text-amber-800">
            <ShieldCheck className="h-4 w-4" /> اصالت کالا
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <a href="tel:02191001234" className="hidden items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-bold text-amber-800 xl:flex">
            <Phone className="h-4 w-4" />
            <span dir="ltr">۰۲۱-۹۱۰۰۱۲۳۴</span>
          </a>
          <button
            onClick={openCart}
            className="relative flex items-center gap-2 rounded-full bg-stone-900 px-4 py-2.5 text-sm font-bold text-amber-50 transition hover:bg-stone-800"
          >
            <ShoppingBag className="h-5 w-5" />
            <span className="hidden sm:inline">سبد خرید</span>
            {count > 0 && (
              <span className="absolute -top-1.5 -left-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-500 px-1 text-[11px] font-black text-white">
                {count.toLocaleString("fa-IR")}
              </span>
            )}
          </button>
        </div>
      </div>

      <div className="border-t border-amber-900/5">
        <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 py-1.5 text-[13px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {CATEGORIES.map((c) => (
            <a key={c.id} href="/#shop" className="whitespace-nowrap rounded-full px-3 py-1.5 text-stone-600 transition hover:bg-amber-50 hover:text-amber-800">
              {c.label}
            </a>
          ))}
          <span className="mr-auto hidden whitespace-nowrap text-stone-400 md:block">ارسال رایگان برای سفارش‌های بالای ۵۰ میلیون تومان</span>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-amber-900/10 bg-white px-4 py-3 lg:hidden">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جستجو…"
            className="mb-3 w-full rounded-xl border border-stone-200 px-4 py-2.5 text-sm outline-none focus:border-amber-400"
          />
          <div className="grid gap-1 text-sm">
            <Link href="/" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 hover:bg-amber-50">خانه</Link>
            <Link href="/#shop" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 hover:bg-amber-50">فروشگاه</Link>
            <Link href="/#calculator" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 hover:bg-amber-50">محاسبه‌گر طلا</Link>
            <Link href="/cart" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 hover:bg-amber-50">سبد خرید</Link>
          </div>
        </div>
      )}
    </header>
  );
}
