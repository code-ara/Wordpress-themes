"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { useCart } from "@/components/CartContext";
import {
  CartIcon,
  ChevronDown,
  CloseIcon,
  HeartIcon,
  MenuIcon,
  PhoneIcon,
  SearchIcon,
  SparkleIcon,
  TruckIcon,
  UserIcon,
} from "@/components/Icons";
import { formatToman } from "@/lib/utils";

type NavCategory = { name: string; slug: string };

const announcements = [
  "ارسال رایگان برای خریدهای بالای ۱٬۵۰۰٬۰۰۰ تومان",
  "کد تخفیف اولین خرید: ROJAN10 — ده درصد تخفیف",
  "مشاوره رایگان انتخاب روتین پوستی با کارشناسان رُژان",
];

export function Header({ categories }: { categories: NavCategory[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const { count, openCart, wishlist } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<
    { slug: string; name: string; brand: string; price: number; image: string }[]
  >([]);
  const [searching, setSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [announcement, setAnnouncement] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setAnnouncement((prev) => (prev + 1) % announcements.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setShowResults(false);
  }, [pathname]);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }
    setSearching(true);
    const id = window.setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/products?q=${encodeURIComponent(query.trim())}&perPage=6`,
        );
        const data = await res.json();
        setResults(data.items ?? []);
        setShowResults(true);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 280);
    return () => window.clearTimeout(id);
  }, [query]);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    if (!query.trim()) return;
    setShowResults(false);
    router.push(`/shop?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <header className="sticky top-0 z-50">
      <div className="bg-plum-950 text-cream-100">
        <div className="container-x flex h-10 items-center justify-between gap-4 text-[11.5px] sm:text-xs">
          <div className="flex items-center gap-2 overflow-hidden">
            <TruckIcon className="size-4 shrink-0 text-brand-300" />
            <p key={announcement} className="animate-fade-in truncate">
              {announcements[announcement]}
            </p>
          </div>
          <div className="hidden items-center gap-4 md:flex">
            <Link href="/track" className="transition hover:text-brand-300">
              پیگیری سفارش
            </Link>
            <span className="text-plum-600">|</span>
            <a href="tel:02191001234" className="flex items-center gap-1.5 transition hover:text-brand-300">
              <PhoneIcon className="size-3.5" />
              ۰۲۱-۹۱۰۰۱۲۳۴
            </a>
          </div>
        </div>
      </div>

      <div className="glass border-b border-plum-100/80 shadow-[0_1px_0_rgba(42,27,46,0.04)]">
        <div className="container-x flex h-[68px] items-center gap-2 sm:gap-3 md:gap-6">
          <button
            type="button"
            aria-label="منو"
            className="btn size-10 shrink-0 border border-plum-200 bg-white/80 lg:hidden"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <CloseIcon className="size-5" /> : <MenuIcon className="size-5" />}
          </button>

          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <span className="grid size-10 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-plum-700 text-white shadow-soft">
              <SparkleIcon className="size-5" />
            </span>
            <span className="leading-none">
              <span className="block text-lg font-extrabold tracking-tight text-plum-950">رُژان</span>
              <span className="block font-display text-[10px] tracking-[0.3em] text-brand-600">
                ROJAN BEAUTY
              </span>
            </span>
          </Link>

          <div ref={boxRef} className="relative hidden flex-1 md:block">
            <form onSubmit={submitSearch} className="relative">
              <SearchIcon className="pointer-events-none absolute right-3.5 top-1/2 size-4.5 -translate-y-1/2 text-plum-400" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onFocus={() => results.length && setShowResults(true)}
                placeholder="جستجوی محصول، برند یا دسته‌بندی…"
                className="field h-11 rounded-full pr-11 pl-4 text-[13px]"
              />
            </form>

            {showResults && (
              <div className="animate-fade-in absolute inset-x-0 top-[calc(100%+8px)] overflow-hidden rounded-3xl border border-plum-100 bg-white shadow-lift">
                {searching ? (
                  <p className="p-5 text-center text-sm text-plum-500">در حال جستجو…</p>
                ) : results.length === 0 ? (
                  <p className="p-5 text-center text-sm text-plum-500">
                    نتیجه‌ای یافت نشد. عبارت دیگری را امتحان کنید.
                  </p>
                ) : (
                  <div className="max-h-[22rem] overflow-y-auto p-2">
                    {results.map((item) => (
                      <Link
                        key={item.slug}
                        href={`/product/${item.slug}`}
                        className="flex items-center gap-3 rounded-2xl p-2 transition hover:bg-cream-100"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.image}
                          alt={item.name}
                          className="size-12 shrink-0 rounded-xl object-cover"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] font-semibold text-plum-900">
                            {item.name}
                          </span>
                          <span className="block text-[11px] text-plum-500">{item.brand}</span>
                        </span>
                        <span className="shrink-0 text-[12px] font-bold text-brand-700">
                          {formatToman(item.price)}
                        </span>
                      </Link>
                    ))}
                    <button
                      type="button"
                      onClick={submitSearch}
                      className="mt-1 w-full rounded-2xl bg-cream-100 py-2.5 text-[12.5px] font-bold text-plum-800 transition hover:bg-cream-200"
                    >
                      مشاهده همه نتایج
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="ms-auto flex items-center gap-1.5 md:gap-2">
            <Link
              href="/wishlist"
              className="btn relative size-10 border border-plum-200 bg-white/80 text-plum-700 hover:text-brand-600"
              aria-label="علاقه‌مندی‌ها"
            >
              <HeartIcon className="size-5" />
              {wishlist.length > 0 && (
                <span className="absolute -left-1 -top-1 grid size-5 place-items-center rounded-full bg-brand-500 text-[10px] font-bold text-white">
                  {wishlist.length.toLocaleString("fa-IR")}
                </span>
              )}
            </Link>

            <Link
              href="/admin"
              className="btn hidden size-10 border border-plum-200 bg-white/80 text-plum-700 hover:text-brand-600 sm:inline-flex"
              aria-label="پنل مدیریت"
            >
              <UserIcon className="size-5" />
            </Link>

            <button
              type="button"
              onClick={openCart}
              className="btn btn-primary relative h-10 px-3 text-[13px] sm:px-4"
            >
              <CartIcon className="size-5" />
              <span className="hidden sm:inline">سبد خرید</span>
              <span className="grid min-w-6 place-items-center rounded-full bg-white/25 px-1.5 text-[11px] font-bold">
                {count.toLocaleString("fa-IR")}
              </span>
            </button>
          </div>
        </div>

        <nav className="container-x hidden h-11 items-center gap-1 border-t border-plum-100 lg:flex">
          {[{ name: "صفحه اصلی", href: "/" }, { name: "فروشگاه", href: "/shop" }].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition ${
                pathname === link.href ? "bg-brand-50 text-brand-700" : "text-plum-700 hover:bg-cream-100"
              }`}
            >
              {link.name}
            </Link>
          ))}

          <div className="group relative">
            <button
              type="button"
              className="flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[13px] font-semibold text-plum-700 transition hover:bg-cream-100"
            >
              دسته‌بندی‌ها
              <ChevronDown className="size-3.5 transition group-hover:rotate-180" />
            </button>
            <div className="invisible absolute right-0 top-full w-72 translate-y-2 rounded-3xl border border-plum-100 bg-white p-2 opacity-0 shadow-lift transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
              {categories.map((category) => (
                <Link
                  key={category.slug}
                  href={`/shop?category=${category.slug}`}
                  className="flex items-center justify-between rounded-2xl px-3 py-2.5 text-[13px] font-medium text-plum-800 transition hover:bg-brand-50 hover:text-brand-700"
                >
                  {category.name}
                  <ChevronDown className="size-3.5 -rotate-90 opacity-40" />
                </Link>
              ))}
            </div>
          </div>

          {[
            { name: "مجله زیبایی", href: "/blog" },
            { name: "درباره ما", href: "/about" },
            { name: "تماس با ما", href: "/contact" },
          ].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition ${
                pathname.startsWith(link.href)
                  ? "bg-brand-50 text-brand-700"
                  : "text-plum-700 hover:bg-cream-100"
              }`}
            >
              {link.name}
            </Link>
          ))}

          <Link
            href="/shop?sort=discount"
            className="ms-auto flex items-center gap-1.5 rounded-full bg-gradient-to-l from-brand-600 to-plum-700 px-4 py-1.5 text-[12.5px] font-bold text-white shadow-soft transition hover:brightness-110"
          >
            <SparkleIcon className="size-4" />
            جشنواره تخفیف‌ها
          </Link>
        </nav>
      </div>

      {menuOpen && (
        <div className="fixed inset-0 top-[108px] z-40 lg:hidden">
          <div className="absolute inset-0 bg-plum-950/40" onClick={() => setMenuOpen(false)} />
          <div className="animate-fade-up relative h-full overflow-y-auto bg-cream-50 p-4 pb-16">
            <form onSubmit={submitSearch} className="relative mb-4 md:hidden">
              <SearchIcon className="pointer-events-none absolute right-3.5 top-1/2 size-4.5 -translate-y-1/2 text-plum-400" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="جستجوی محصول…"
                className="field h-11 rounded-full pr-11 pl-4 text-[13px]"
              />
            </form>

            <div className="grid gap-1">
              {[
                { name: "صفحه اصلی", href: "/" },
                { name: "فروشگاه", href: "/shop" },
                { name: "مجله زیبایی", href: "/blog" },
                { name: "علاقه‌مندی‌ها", href: "/wishlist" },
                { name: "پیگیری سفارش", href: "/track" },
                { name: "درباره ما", href: "/about" },
                { name: "تماس با ما", href: "/contact" },
                { name: "پنل مدیریت", href: "/admin" },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-plum-800 shadow-soft/40"
                >
                  {link.name}
                </Link>
              ))}
            </div>

            <p className="mt-5 mb-2 px-1 text-xs font-bold text-plum-500">دسته‌بندی‌ها</p>
            <div className="grid grid-cols-2 gap-2">
              {categories.map((category) => (
                <Link
                  key={category.slug}
                  href={`/shop?category=${category.slug}`}
                  className="rounded-2xl bg-white px-3 py-2.5 text-[12.5px] font-semibold text-plum-700"
                >
                  {category.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}


