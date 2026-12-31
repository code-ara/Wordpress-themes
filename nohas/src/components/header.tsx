"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  Sparkles,
  Truck,
  UserRound,
  X,
} from "lucide-react";
import { useShop } from "@/components/shop-provider";
import { categories, products } from "@/data/catalog-data";
import { faNum, priceFa } from "@/lib/format";

export function BrandLogo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-3" aria-label="نُحاس — صفحه اصلی">
      <span
        className={`flex h-12 w-11 items-center justify-center border ${
          light ? "border-paper bg-clay text-paper" : "border-ink bg-clay text-paper"
        } rounded-t-full hard-shadow-sm transition-transform group-hover:-rotate-3`}
      >
        <svg viewBox="0 0 40 40" className="h-8 w-8" fill="none" aria-hidden="true">
          <path
            d="M11 18h18l-2.2 13.5c-.2 1.4-1.4 2.5-2.8 2.5h-8c-1.4 0-2.6-1.1-2.8-2.5L11 18Z"
            fill="#F3EDE2"
          />
          <path d="M9 20c-3 0-4.5 2-4 4.5.4 2 2 3 3.5 2.5M31 20c3 0 4.5 2 4 4.5-.4 2-2 3-3.5 2.5" stroke="#F3EDE2" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M10 16.5h20" stroke="#F3EDE2" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M20 10c-2 2-2.5 3.6 0 5.5 2.5-1.9 2-3.5 0-5.5Z" fill="#C99A45" />
        </svg>
      </span>
      <span className="flex flex-col">
        <span
          className={`font-serif text-[2rem] font-bold leading-[1.05] ${
            light ? "text-paper" : "text-ink"
          }`}
        >
          نُحاس
        </span>
        <span className={`mt-0.5 text-[10px] font-medium tracking-wide ${light ? "text-paper/70" : "text-ink-soft"}`}>
          مس، لعاب و هنر آشپزخانه
        </span>
      </span>
    </Link>
  );
}

export function Header() {
  const { cartCount, wishlist, setCartOpen, mobileMenuOpen, setMobileMenuOpen, searchOpen, setSearchOpen, hydrated } =
    useShop();
  const [shopMenuOpen, setShopMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const pathname = usePathname();
  const router = useRouter();
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const megaTimer = useRef<number | null>(null);

  useEffect(() => {
    setMobileMenuOpen(false);
    setShopMenuOpen(false);
  }, [pathname, setMobileMenuOpen]);

  useEffect(() => {
    if (searchOpen) {
      const t = window.setTimeout(() => searchInputRef.current?.focus(), 80);
      return () => window.clearTimeout(t);
    }
  }, [searchOpen]);

  const results = useMemo(() => {
    const q = query.trim();
    if (!q) return products.slice(0, 4);
    return products
      .filter(
        (p) =>
          p.name.includes(q) ||
          p.subtitle.includes(q) ||
          p.description.includes(q) ||
          p.materials.join(" ").includes(q) ||
          categories.find((c) => c.slug === p.categorySlug)?.name.includes(q),
      )
      .slice(0, 6);
  }, [query]);

  const openMega = () => {
    if (megaTimer.current) window.clearTimeout(megaTimer.current);
    setShopMenuOpen(true);
  };
  const closeMega = () => {
    megaTimer.current = window.setTimeout(() => setShopMenuOpen(false), 160);
  };

  const navLinks = [
    { href: "/shop?sort=popular", label: "پرفروش‌ها" },
    { href: `/product/chef-knife-ostad`, label: "چاقوی امضا" },
    { href: "/about", label: "قصه‌ی نُحاس" },
    { href: "/blog", label: "مجله" },
  ];

  return (
    <>
      <header className="sticky top-0 z-[70] border-b border-ink bg-paper">
        {/* نوار اعلان */}
        <div className="flex items-center justify-between gap-4 bg-clay px-4 py-2 text-paper md:px-8">
          <p className="mx-auto flex items-center gap-2 text-center text-[11px] font-medium md:text-xs">
            <Truck className="hidden h-3.5 w-3.5 sm:block" />
            ارسال رایگان سفارش‌های بالای ۳٬۵۰۰٬۰۰۰ تومان • ۷ روز ضمانت بی‌قیدوشرط بازگشت
          </p>
          <div className="hidden items-center gap-4 text-[11px] lg:flex">
            <Link href="/track" className="hover:underline underline-offset-4">
              پیگیری سفارش
            </Link>
            <Link href="/wordpress" className="hover:underline underline-offset-4">
              نسخه وردپرس
            </Link>
          </div>
        </div>

        {/* نوار اصلی */}
        <div className="relative mx-auto flex max-w-[1440px] items-center justify-between px-4 py-3.5 md:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label="باز کردن منو"
              className="flex h-11 w-11 items-center justify-center border border-ink bg-paper lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <BrandLogo />
          </div>

          {/* ناوبری دسکتاپ */}
          <nav className="hidden items-center gap-7 lg:flex" aria-label="منوی اصلی">
            <div className="relative" onMouseEnter={openMega} onMouseLeave={closeMega}>
              <Link
                href="/shop"
                className={`flex items-center gap-1 py-2 text-sm font-bold transition-colors hover:text-clay ${
                  pathname.startsWith("/shop") ? "text-clay" : "text-ink"
                }`}
              >
                فروشگاه
                <ChevronDown className={`h-4 w-4 transition-transform ${shopMenuOpen ? "rotate-180" : ""}`} />
              </Link>

              {shopMenuOpen && (
                <div
                  onMouseEnter={openMega}
                  onMouseLeave={closeMega}
                  className="absolute right-0 top-full w-[680px] border border-ink bg-paper p-6 hard-shadow"
                >
                  <div className="grid grid-cols-3 gap-3">
                    {categories.map((c) => (
                      <Link
                        key={c.slug}
                        href={`/shop?category=${c.slug}`}
                        onClick={() => setShopMenuOpen(false)}
                        className="group flex items-center gap-3 border border-ink/15 bg-paper-2/70 p-2.5 transition-colors hover:border-ink hover:bg-paper"
                      >
                        <div className="h-14 w-14 shrink-0 overflow-hidden border border-ink bg-paper">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={c.image} alt={c.name} className="h-full w-full object-cover" />
                        </div>
                        <div>
                          <p className="font-serif text-base font-bold group-hover:text-clay">{c.name}</p>
                          <p className="mt-0.5 text-[11px] text-ink-soft">{c.tagline}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-ink/15 pt-4 text-xs">
                    <span className="flex items-center gap-1.5 text-ink-soft">
                      <Sparkles className="h-3.5 w-3.5 text-clay" />
                      کالکشن جدید بهار: لعابِ مریم‌گلی رسید
                    </span>
                    <Link
                      href="/shop"
                      onClick={() => setShopMenuOpen(false)}
                      className="font-bold text-clay underline underline-offset-4"
                    >
                      مشاهده همه ۲۴ کالا ←
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`py-2 text-sm font-bold transition-colors hover:text-clay ${
                  pathname === item.href ? "text-clay" : "text-ink"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* آیکون‌های عملیاتی */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="جستجو در محصولات"
              className="flex h-10 w-10 items-center justify-center border border-ink bg-paper transition-colors hover:bg-ink hover:text-paper sm:h-11 sm:w-11"
            >
              <Search className="h-4.5 w-4.5" />
            </button>
            <Link
              href="/wishlist"
              aria-label="علاقه‌مندی‌ها"
              className="relative flex h-10 w-10 items-center justify-center border border-ink bg-paper transition-colors hover:bg-ink hover:text-paper sm:h-11 sm:w-11"
            >
              <Heart className="h-4.5 w-4.5" />
              {hydrated && wishlist.length > 0 && (
                <span className="absolute -top-2 -left-2 flex h-5 min-w-5 items-center justify-center bg-clay px-1 text-[10px] font-bold text-paper">
                  {faNum(wishlist.length)}
                </span>
              )}
            </Link>
            <Link
              href="/track"
              aria-label="پیگیری سفارش"
              className="hidden h-11 w-11 items-center justify-center border border-ink bg-paper transition-colors hover:bg-ink hover:text-paper xl:flex"
            >
              <UserRound className="h-4.5 w-4.5" />
            </Link>
            <button
              onClick={() => setCartOpen(true)}
              className="flex h-10 items-center gap-2 border border-ink bg-ink px-3 text-paper transition-colors hover:bg-clay sm:h-11 sm:px-4"
              aria-label={`سبد خرید با ${cartCount} کالا`}
            >
              <ShoppingBag className="h-4.5 w-4.5" />
              <span className="hidden text-xs font-bold md:inline">سبد خرید</span>
              <span className="flex h-5 min-w-5 items-center justify-center bg-clay px-1 text-[11px] font-bold text-paper">
                {faNum(hydrated ? cartCount : 0)}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* منوی موبایل */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[110] flex lg:hidden">
          <div className="absolute inset-0 bg-night/60" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative z-10 flex h-full w-[88%] max-w-sm flex-col border-r border-ink bg-paper p-6 overflow-y-auto">
            <div className="flex items-center justify-between">
              <BrandLogo />
              <button
                onClick={() => setMobileMenuOpen(false)}
                aria-label="بستن منو"
                className="flex h-10 w-10 items-center justify-center border border-ink bg-paper"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-8 space-y-1">
              <Link
                href="/shop"
                onClick={() => setMobileMenuOpen(false)}
                className="block border-b border-ink/15 py-3 font-serif text-2xl font-bold hover:text-clay"
              >
                همه‌ی محصولات فروشگاه
              </Link>
              {navLinks.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block border-b border-ink/15 py-3 font-serif text-2xl font-bold hover:text-clay"
                >
                  {l.label}
                </Link>
              ))}
            </div>
            <h4 className="mt-7 text-xs font-bold text-ink-soft">درب‌های فروشگاه</h4>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              {categories.map((c) => (
                <Link
                  key={c.slug}
                  href={`/shop?category=${c.slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="border border-ink bg-paper-2 p-3 text-center text-xs font-bold hover:bg-clay hover:text-paper"
                >
                  {c.name}
                </Link>
              ))}
            </div>
            <Link
              href="/track"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-6 border border-ink bg-ink py-3 text-center text-xs font-bold text-paper"
            >
              پیگیری سفارش من
            </Link>
          </div>
        </div>
      )}

      {/* مودال جستجوی آنی */}
      {searchOpen && (
        <div className="fixed inset-0 z-[115] flex items-start justify-center px-4 pt-24">
          <div className="absolute inset-0 bg-night/70" onClick={() => setSearchOpen(false)} />
          <div className="relative z-10 w-full max-w-2xl border border-ink bg-paper p-6 hard-shadow-clay">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl font-bold">جستجو در قلم‌گنج نُحاس</h3>
              <button
                onClick={() => setSearchOpen(false)}
                aria-label="بستن جستجو"
                className="flex h-9 w-9 items-center justify-center border border-ink hover:bg-ink hover:text-paper"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSearchOpen(false);
                router.push(query.trim() ? `/shop?q=${encodeURIComponent(query.trim())}` : "/shop");
              }}
              className="mt-4 flex items-center border border-ink bg-paper-2 px-4 py-3"
            >
              <Search className="h-5 w-5 text-clay" />
              <input
                ref={searchInputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="دنبال قابلمه مسی، سرامیک، چاقوی دمشق یا استکان می‌گردید؟"
                className="w-full bg-transparent px-3 text-sm outline-none placeholder:text-ink-soft/70"
              />
            </form>
            <div className="mt-5">
              <p className="mb-3 text-xs font-bold text-ink-soft">
                {query.trim() ? `نتایج جستجو (${faNum(results.length)})` : "پیشنهادهای محبوب"}
              </p>
              {results.length === 0 ? (
                <p className="py-6 text-center text-sm text-ink-soft">
                  محصولی با این عبارت پیدا نشد؛ «مس»، «سرامیک» یا «چاقو» را امتحان کنید.
                </p>
              ) : (
                <div className="grid gap-2 sm:grid-cols-2">
                  {results.map((p) => (
                    <Link
                      key={p.slug}
                      href={`/product/${p.slug}`}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center gap-3 border border-ink/20 bg-paper p-2 transition-colors hover:border-ink hover:bg-paper-2"
                    >
                      <div className="h-12 w-12 shrink-0 overflow-hidden border border-ink bg-paper-2">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={p.colors[0]?.image ?? p.images[0]}
                          alt={p.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-serif text-sm font-bold">{p.name}</p>
                        <p className="text-xs text-clay">{priceFa(p.price)} تومان</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
