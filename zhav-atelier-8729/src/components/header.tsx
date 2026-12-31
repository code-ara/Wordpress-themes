"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { IconBag, IconMenu, IconPhone, IconSearch, IconSparkle, IconTruck, IconX } from "@/components/icons";
import { useCart } from "@/lib/cart";
import { faNum, SHOP_PHONE } from "@/lib/utils";

const navLinks = [
  { href: "/", label: "خانه" },
  { href: "/shop", label: "فروشگاه" },
  { href: "/shop?cat=manto-coat", label: "مانتو و پالتو" },
  { href: "/shop?cat=dress", label: "پیراهن مجلسی" },
  { href: "/shop?cat=scarf", label: "شال و روسری" },
  { href: "/shop?cat=bag-accessory", label: "کیف و اکسسوری" },
  { href: "/track", label: "پیگیری سفارش" },
];

export function Header() {
  const { count, hydrated, setDrawerOpen } = useCart();
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const submitSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
    setMenuOpen(false);
  };

  const isActive = (href: string) => {
    if (href.includes("?")) return false;
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const searchBox = (
    <form onSubmit={submitSearch} className="relative w-full" role="search">
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="جستجوی محصول… مثلاً شومیز"
        className="field rounded-full pe-12"
        aria-label="جستجوی محصول"
      />
      <button
        type="submit"
        aria-label="جستجو"
        className="absolute end-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-ink-900 text-cream-50 transition-colors hover:bg-blush-600"
      >
        <IconSearch className="h-4 w-4" />
      </button>
    </form>
  );

  return (
    <>
      <div className="bg-ink-900 text-cream-100">
        <div className="container-shop flex items-center justify-between gap-4 py-2 text-xs">
          <p className="flex items-center gap-2">
            <IconTruck className="h-4 w-4 text-gold-400" />
            ارسال رایگان برای خرید بالای ۲ میلیون تومان + ۷ روز ضمانت بازگشت
          </p>
          <p className="hidden items-center gap-2 sm:flex" dir="rtl">
            <IconPhone className="h-3.5 w-3.5 text-gold-400" />
            {SHOP_PHONE}
            <span className="text-cream-100/50">|</span>
            شنبه تا پنجشنبه، ۹ تا ۱۸
          </p>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-cream-200 bg-cream-50/90 shadow-sm shadow-ink-900/5 backdrop-blur-md">
        <div className="container-shop flex items-center gap-4 py-3.5 lg:py-4">
          <button
            type="button"
            aria-label="باز کردن منو"
            onClick={() => setMenuOpen(true)}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-cream-200 bg-white text-ink-900 lg:hidden"
          >
            <IconMenu className="h-5 w-5" />
          </button>

          <Link href="/" className="shrink-0 leading-none">
            <span className="block text-2xl font-black tracking-tight text-ink-900">
              بوتیک <span className="text-blush-600">ژاو</span>
            </span>
            <span className="mt-1 block text-[10px] font-semibold tracking-[0.3em] text-gold-600">
              ZHAV BOUTIQUE
            </span>
          </Link>

          <div className="mx-auto hidden w-full max-w-xl md:block">{searchBox}</div>

          <div className="ms-auto flex items-center gap-2 md:ms-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="سبد خرید"
              className="relative flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-ink-900 px-3.5 text-cream-50 transition-colors hover:bg-blush-600"
            >
              <IconBag className="h-5 w-5" />
              <span className="hidden text-sm font-bold xl:inline">سبد خرید</span>
              {hydrated && count > 0 && (
                <span
                  key={count}
                  className="absolute -top-1.5 -start-1.5 flex h-5.5 min-w-5.5 animate-pop items-center justify-center rounded-full bg-blush-500 px-1 text-[11px] font-bold text-white ring-2 ring-cream-50"
                >
                  {faNum(count)}
                </span>
              )}
            </button>
          </div>
        </div>

        <nav className="hidden border-t border-cream-200/80 lg:block">
          <div className="container-shop flex items-center gap-7 py-2.5 text-sm font-semibold">
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`transition-colors hover:text-blush-600 ${
                  isActive(l.href) ? "text-blush-600" : "text-ink-700"
                }`}
              >
                {l.label}
              </Link>
            ))}
            <Link
              href="/shop?sale=1"
              className="ms-auto flex items-center gap-1.5 rounded-full bg-blush-50 px-4 py-1.5 font-bold text-blush-600 transition-colors hover:bg-blush-600 hover:text-white"
            >
              <IconSparkle className="h-4 w-4" />
              حراج آخر فصل
            </Link>
          </div>
        </nav>
      </header>

      {/* Mobile menu */}
      <div className={`fixed inset-0 z-50 lg:hidden ${menuOpen ? "" : "pointer-events-none"}`}>
        <div
          onClick={() => setMenuOpen(false)}
          className={`absolute inset-0 bg-ink-950/40 backdrop-blur-sm transition-opacity duration-300 ${
            menuOpen ? "opacity-100" : "opacity-0"
          }`}
        />
        <div
          className={`absolute inset-y-0 start-0 flex w-80 max-w-[85vw] flex-col bg-cream-50 shadow-2xl transition-transform duration-300 ${
            menuOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b border-cream-200 p-4">
            <span className="text-lg font-black">
              بوتیک <span className="text-blush-600">ژاو</span>
            </span>
            <button
              type="button"
              aria-label="بستن منو"
              onClick={() => setMenuOpen(false)}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-cream-100 text-ink-700"
            >
              <IconX className="h-4.5 w-4.5" />
            </button>
          </div>
          <div className="border-b border-cream-200 p-4">{searchBox}</div>
          <nav className="flex flex-col gap-1 overflow-y-auto p-4">
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setMenuOpen(false)}
                className={`rounded-xl px-4 py-3 font-semibold transition-colors ${
                  isActive(l.href)
                    ? "bg-blush-50 text-blush-700"
                    : "text-ink-700 hover:bg-cream-100"
                }`}
              >
                {l.label}
              </Link>
            ))}
            <Link
              href="/shop?sale=1"
              onClick={() => setMenuOpen(false)}
              className="mt-2 flex items-center gap-2 rounded-xl bg-blush-600 px-4 py-3 font-bold text-white"
            >
              <IconSparkle className="h-4.5 w-4.5" />
              حراج آخر فصل — تا ۲۵٪ تخفیف
            </Link>
          </nav>
          <div className="mt-auto border-t border-cream-200 p-4 text-xs text-ink-500">
            <p className="flex items-center gap-2">
              <IconPhone className="h-4 w-4 text-blush-500" />
              پشتیبانی: {SHOP_PHONE}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}