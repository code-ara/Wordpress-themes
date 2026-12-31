"use client";

import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { BagIcon, CloseIcon, MenuIcon, SearchIcon } from "@/components/icons";
import { useOverlay } from "@/components/use-overlay";
import { cart, useCart } from "@/lib/cart";
import { toFa } from "@/lib/format";
import { STORE } from "@/lib/shop-config";

type NavCategory = { slug: string; name: string };

export function Header({ categories }: { categories: NavCategory[] }) {
  const { count } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const menuRef = useRef<HTMLDivElement>(null);
  useOverlay(menuOpen, closeMenu, menuRef);

  return (
    <>
      <div className="on-dark bg-ink text-chalk">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-between gap-4 px-4 text-xs sm:px-6 sm:text-[13px] lg:px-8">
          <p className="min-w-0 truncate">
            <span className="sm:hidden">ارسال رایگان بالای ۵ میلیون</span>
            <span className="hidden sm:inline">ارسال رایگان برای خریدهای بالای ۵ میلیون تومان</span>
            <span className="mx-2 text-white/30">|</span>
            <span className="text-tape">
              ۱۰٪ تخفیف با کد <span dir="ltr">RAD10</span>
            </span>
          </p>
          <nav aria-label="پیوندهای کمکی" className="hidden shrink-0 items-center gap-5 md:flex">
            <Link href="/track" className="text-white/75 transition-colors hover:text-white">
              پیگیری سفارش
            </Link>
            <Link href="/about" className="text-white/75 transition-colors hover:text-white">
              درباره راد
            </Link>
            <a href={STORE.phoneHref} dir="ltr" className="text-white/75 transition-colors hover:text-white">
              {STORE.phone}
            </a>
          </nav>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-line bg-cloth/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:h-[72px] lg:gap-8 lg:px-8">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="باز کردن فهرست"
            aria-expanded={menuOpen}
            className="-ms-2 grid h-11 w-11 cursor-pointer place-items-center rounded-[3px] transition-colors hover:bg-ink/5 lg:hidden"
          >
            <MenuIcon className="h-6 w-6" />
          </button>

          <Link href="/" className="flex items-baseline gap-2.5" aria-label="راد، صفحهٔ نخست">
            <span className="display text-[38px] leading-none font-bold">راد</span>
            <span className="hidden border-s border-ink/20 ps-2.5 text-xs text-muted sm:inline">بوتیک مردانه</span>
          </Link>

          <nav aria-label="دسته‌بندی‌ها" className="hidden items-center gap-x-5 text-[14.5px] lg:flex xl:gap-x-7">
            <Link href="/shop" className="py-2 font-medium transition-colors hover:text-tape-deep">
              همه
            </Link>
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/shop?cat=${c.slug}`}
                className="py-2 font-medium transition-colors hover:text-tape-deep"
              >
                {c.name}
              </Link>
            ))}
            <Link href="/shop?sale=1" className="py-2 font-semibold text-wine transition-colors hover:text-ink">
              حراج
            </Link>
          </nav>

          <div className="ms-auto flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="جست‌وجو"
              aria-expanded={searchOpen}
              className="grid h-11 w-11 cursor-pointer place-items-center rounded-[3px] transition-colors hover:bg-ink/5"
            >
              {searchOpen ? <CloseIcon className="h-[22px] w-[22px]" /> : <SearchIcon className="h-[22px] w-[22px]" />}
            </button>
            <button
              type="button"
              onClick={() => cart.open()}
              aria-label={count > 0 ? `سبد خرید، ${toFa(count)} کالا` : "سبد خرید"}
              className="relative -me-2 grid h-11 w-11 cursor-pointer place-items-center rounded-[3px] transition-colors hover:bg-ink/5"
            >
              <BagIcon className="h-6 w-6" />
              {count > 0 && (
                <span className="absolute top-1 right-0.5 grid h-[19px] min-w-[19px] place-items-center rounded-full bg-tape px-1 text-[11px] leading-none font-bold text-ink">
                  {toFa(count)}
                </span>
              )}
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="border-t border-line bg-chalk">
            <form
              action="/shop"
              role="search"
              onSubmit={() => setSearchOpen(false)}
              className="mx-auto flex max-w-7xl gap-2 px-4 py-3 sm:px-6 lg:px-8"
            >
              <label htmlFor="header-search" className="sr-only">
                جست‌وجوی محصول
              </label>
              <input
                id="header-search"
                name="q"
                type="search"
                autoFocus
                required
                placeholder="مثلاً پیراهن سفید یا کفش آکسفورد"
                className="field"
              />
              <button type="submit" className="btn btn-ink shrink-0 px-5">
                جست‌وجو
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Mobile menu */}
      <div
        onClick={closeMenu}
        aria-hidden="true"
        className={`fixed inset-0 z-50 bg-ink/50 transition-opacity duration-300 lg:hidden ${
          menuOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <div
        ref={menuRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="فهرست فروشگاه"
        inert={!menuOpen}
        className={`fixed inset-y-0 right-0 z-50 flex w-[86%] max-w-sm flex-col bg-chalk shadow-2xl transition-transform duration-300 lg:hidden ${
          menuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-line px-5">
          <span className="display text-3xl font-bold">راد</span>
          <button
            type="button"
            onClick={closeMenu}
            aria-label="بستن فهرست"
            className="-me-2 grid h-11 w-11 cursor-pointer place-items-center rounded-[3px] hover:bg-ink/5"
          >
            <CloseIcon className="h-6 w-6" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-5">
          <form action="/shop" role="search" onSubmit={closeMenu} className="flex gap-2">
            <label htmlFor="menu-search" className="sr-only">
              جست‌وجوی محصول
            </label>
            <input id="menu-search" name="q" type="search" required placeholder="جست‌وجو در فروشگاه" className="field" />
            <button type="submit" aria-label="جست‌وجو" className="btn btn-ink w-12 shrink-0 px-0">
              <SearchIcon />
            </button>
          </form>
          <nav aria-label="دسته‌بندی‌ها" className="mt-5 flex flex-col">
            <Link href="/shop" onClick={closeMenu} className="display border-b border-line py-3 text-[26px]">
              همهٔ محصولات
            </Link>
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/shop?cat=${c.slug}`}
                onClick={closeMenu}
                className="display border-b border-line py-3 text-[26px]"
              >
                {c.name}
              </Link>
            ))}
            <Link
              href="/shop?sale=1"
              onClick={closeMenu}
              className="display border-b border-line py-3 text-[26px] text-wine"
            >
              حراج
            </Link>
          </nav>
          <div className="mt-6 flex flex-col gap-3 text-[15px]">
            <Link href="/track" onClick={closeMenu} className="py-1">
              پیگیری سفارش
            </Link>
            <Link href="/about" onClick={closeMenu} className="py-1">
              درباره راد
            </Link>
            <a href={STORE.phoneHref} className="py-1 text-muted">
              تماس: <span dir="ltr">{STORE.phone}</span>
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
