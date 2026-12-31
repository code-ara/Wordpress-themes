"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ChevronDown,
  ChevronLeft,
  Heart,
  Menu,
  Phone,
  ShoppingBag,
  Sparkles,
  Truck,
  User,
  X,
} from "lucide-react";
import { STORE } from "@/lib/constants";
import { asset, formatNumber, IS_STATIC, toFaDigits } from "@/lib/format";
import type { NavCategory } from "@/lib/types";
import { SearchBox } from "./search-box";
import { useStore } from "./store-context";
import { Logo } from "./ui";

const NAV = [
  { href: "/", label: "خانه" },
  { href: "/shop", label: "فروشگاه" },
  { href: "/shop?sale=1", label: "حراج ویژه" },
  { href: "/shop?sort=popular", label: "پرفروش‌ترین‌ها" },
  { href: "/blog", label: "مجله آراد" },
  { href: "/track", label: "پیگیری سفارش" },
  { href: "/about", label: "درباره ما" },
];

function Badge({ value }: { value: number }) {
  if (value <= 0) return null;
  return (
    <span className="absolute -top-1 -end-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brand-500 px-1 text-[10px] font-bold text-white">
      {toFaDigits(value > 99 ? "99+" : value)}
    </span>
  );
}

export function Header({ categories }: { categories: NavCategory[] }) {
  const pathname = usePathname();
  const { count, subtotal, wishlist, hydrated, setMiniCartOpen } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 100);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href: string) => !href.includes("?") && (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <div className="bg-ink text-[12px] text-stone-300">
        <div className="container-x flex h-9 items-center justify-between gap-4">
          <p className="flex items-center gap-2 truncate">
            <Truck size={14} className="shrink-0 text-brand-300" />
            ارسال رایگان برای سفارش‌های بالای ۵ میلیون تومان به سراسر ایران
          </p>
          <div className="hidden items-center gap-5 sm:flex">
            <span className="flex items-center gap-1.5" dir="ltr">
              {STORE.phone}
              <Phone size={13} className="text-brand-300" />
            </span>
            <Link href="/track" className="transition hover:text-white">
              پیگیری سفارش
            </Link>
            <Link href={IS_STATIC ? "/admin/" : "/admin"} className="transition hover:text-white">
              ورود مدیر
            </Link>
          </div>
        </div>
      </div>

      <header
        className={`sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur transition-shadow ${
          scrolled ? "shadow-[0_6px_24px_rgba(0,0,0,0.06)]" : ""
        }`}
      >
        <div className="container-x flex h-[76px] items-center gap-4 lg:gap-10">
          <button
            onClick={() => setMobileOpen(true)}
            className="-ms-2 rounded-md p-2 text-ink lg:hidden"
            aria-label="منو"
          >
            <Menu size={22} />
          </button>
          <Logo />
          <div className="hidden flex-1 md:block">
            <SearchBox />
          </div>
          <div className="ms-auto flex items-center gap-1 sm:gap-2">
            <Link
              href="/track"
              className="hidden rounded-full p-2.5 text-ink transition hover:bg-stone-100 sm:block"
              aria-label="پیگیری سفارش"
              title="پیگیری سفارش"
            >
              <User size={21} />
            </Link>
            <Link
              href="/wishlist"
              className="relative rounded-full p-2.5 text-ink transition hover:bg-stone-100"
              aria-label="علاقه‌مندی‌ها"
              title="علاقه‌مندی‌ها"
            >
              <Heart size={21} />
              {hydrated && <Badge value={wishlist.length} />}
            </Link>
            <button
              onClick={() => setMiniCartOpen(true)}
              className="flex items-center gap-3 rounded-full p-2.5 text-ink transition hover:bg-stone-100 lg:pe-4"
              aria-label="سبد خرید"
            >
              <span className="relative">
                <ShoppingBag size={21} />
                {hydrated && <Badge value={count} />}
              </span>
              <span className="hidden text-start leading-tight lg:block">
                <span className="block text-[11px] text-stone-500">سبد خرید</span>
                <span className="block text-[13px] font-bold">
                  {hydrated ? formatNumber(subtotal) : "۰"} <span className="font-normal">تومان</span>
                </span>
              </span>
            </button>
          </div>
        </div>

        <nav className="hidden border-t border-stone-100 lg:block">
          <div className="container-x flex h-12 items-center gap-1">
            <div className="group relative h-full">
              <button className="flex h-full items-center gap-2 bg-ink px-5 text-sm font-medium text-white">
                <Menu size={16} />
                دسته‌بندی محصولات
                <ChevronDown size={14} className="transition group-hover:rotate-180" />
              </button>
              <div className="invisible absolute start-0 top-full z-50 w-[680px] translate-y-2 opacity-0 transition duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                <div className="grid grid-cols-[1fr_220px] overflow-hidden rounded-b-xl border border-stone-200 bg-white shadow-2xl">
                  <ul className="grid grid-cols-2 gap-1 p-4">
                    {categories.map((c) => (
                      <li key={c.slug}>
                        <Link
                          href={`/shop?category=${c.slug}`}
                          className="flex items-center gap-3 rounded-lg p-2 transition hover:bg-cream"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={asset(c.image)} alt="" className="h-12 w-12 rounded-md object-cover" />
                          <span>
                            <span className="block text-sm font-semibold">{c.name}</span>
                            <span className="block text-xs text-stone-500">{toFaDigits(c.count)} محصول</span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link href="/shop?sale=1" className="relative block overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={asset("/images/hero-2.jpg")} alt="" className="absolute inset-0 h-full w-full object-cover" />
                    <span className="absolute inset-0 bg-linear-to-t from-black/80 to-transparent" />
                    <span className="absolute inset-x-4 bottom-4 text-white">
                      <span className="block text-xs text-brand-300">حراج فصل</span>
                      <span className="mt-1 block text-lg font-bold">تا ۲۰٪ تخفیف</span>
                    </span>
                  </Link>
                </div>
              </div>
            </div>
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`relative px-4 py-3 text-sm font-medium transition hover:text-brand-600 ${
                  isActive(item.href) ? "text-brand-600" : "text-ink"
                }`}
              >
                {item.label}
                {item.href === "/shop?sale=1" && (
                  <span className="absolute -top-0.5 end-0 rounded bg-red-600 px-1 text-[9px] leading-4 text-white">
                    داغ
                  </span>
                )}
              </Link>
            ))}
            <span className="ms-auto hidden items-center gap-1.5 text-[13px] text-brand-700 xl:flex">
              <Sparkles size={15} />
              کالکشن جدید فصل رسید
            </span>
          </div>
        </nav>

        <div className="border-t border-stone-100 px-4 py-2.5 md:hidden">
          <SearchBox />
        </div>
      </header>

      <div
        className={`fixed inset-0 z-[70] lg:hidden ${mobileOpen ? "" : "pointer-events-none"}`}
        aria-hidden={!mobileOpen}
        inert={!mobileOpen}
      >
        <div
          onClick={() => setMobileOpen(false)}
          className={`absolute inset-0 bg-black/50 transition-opacity ${mobileOpen ? "opacity-100" : "opacity-0"}`}
        />
        <aside
          className={`absolute inset-y-0 right-0 flex w-[85%] max-w-sm flex-col bg-white shadow-2xl transition-transform duration-300 ${
            mobileOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b border-stone-200 p-4">
            <Logo />
            <button onClick={() => setMobileOpen(false)} aria-label="بستن منو" className="rounded-md p-2">
              <X size={22} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            <ul className="space-y-1">
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between rounded-lg px-3 py-3 text-[15px] font-medium hover:bg-cream"
                  >
                    {item.label}
                    <ChevronLeft size={16} className="text-stone-400" />
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mb-2 mt-6 px-3 text-xs font-bold text-stone-500">دسته‌بندی‌ها</p>
            <ul className="space-y-1">
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/shop?category=${c.slug}`}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-cream"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={asset(c.image)} alt="" className="h-10 w-10 rounded-md object-cover" />
                    <span className="flex-1 text-sm">{c.name}</span>
                    <span className="text-xs text-stone-400">{toFaDigits(c.count)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="border-t border-stone-200 p-4 text-sm text-stone-600">
            <p className="flex items-center gap-2">
              <Phone size={15} className="text-brand-600" />
              <span dir="ltr">{STORE.phone}</span>
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
