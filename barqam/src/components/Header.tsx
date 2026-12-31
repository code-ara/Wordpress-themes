"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "@/components/store";
import {
  BoltIcon,
  CartIcon,
  CATEGORY_ICONS,
  ChevronDown,
  CloseIcon,
  CompareIcon,
  HeartIcon,
  MenuIcon,
  MinusIcon,
  PhoneIcon,
  PlusIcon,
  SearchIcon,
  TagIcon,
  TrashIcon,
  TruckIcon,
} from "@/components/icons";
import { cn, formatCompactToman, formatToman } from "@/lib/format";
import { IS_STATIC, suggestProducts } from "@/lib/demo-bridge";
import type { CategoryData } from "@/lib/types";

type Suggestion = {
  id: number;
  slug: string;
  name: string;
  brand: string;
  price: number;
  image: string | null;
};

const NAV_LINKS = [
  { href: "/products?sort=discount", label: "تخفیف‌های امروز", icon: TagIcon },
  { href: "/products?sort=popular", label: "پرفروش‌ترین‌ها" },
  { href: "/products?isNew=1", label: "جدیدترین‌ها" },
  { href: "/blog", label: "راهنمای خرید" },
  { href: "/track", label: "پیگیری سفارش" },
  { href: "/contact", label: "تماس با ما" },
];

export function Header({ categories }: { categories: CategoryData[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const {
    cart,
    cartCount,
    cartSubtotal,
    setQty,
    removeFromCart,
    wishlist,
    compare,
    clearCart,
  } = useStore();

  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [openSuggest, setOpenSuggest] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setCartOpen(false);
    setMegaOpen(false);
    setOpenSuggest(false);
  }, [pathname]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setOpenSuggest(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = window.setTimeout(async () => {
      try {
        setSuggestions(await suggestProducts(query));
      } catch {
        /* offline */
      }
    }, 260);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenSuggest(false);
        setCartOpen(false);
        setMobileOpen(false);
        setMegaOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setOpenSuggest(false);
    router.push(`/products?q=${encodeURIComponent(query.trim())}`);
  };

  const totalCategories = useMemo(
    () => categories.reduce((s, c) => s + c.count, 0),
    [categories],
  );

  return (
    <>
      <div className="bg-brand-950 text-sand-200">
        <div className="container-x flex h-9 items-center justify-between gap-3 text-[11.5px]">
          <div className="flex items-center gap-4">
            <span className="hidden items-center gap-1.5 sm:flex">
              <TruckIcon className="h-3.5 w-3.5 text-accent-300" />
              ارسال رایگان سفارش‌های بالای ۲۰ میلیون تومان
            </span>
            <span className="hidden items-center gap-1.5 lg:flex">
              <BoltIcon className="h-3.5 w-3.5 text-accent-300" />
              تحویل اکسپرس در تهران، ۳ ساعته
            </span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="tel:02191009200"
              className="flex items-center gap-1.5 transition hover:text-accent-200"
            >
              <PhoneIcon className="h-3.5 w-3.5" />
              ۰۲۱-۹۱۰۰۹۲۰۰
            </a>
            <Link href="/track" className="hidden transition hover:text-accent-200 sm:block">
              پیگیری سفارش
            </Link>
            {!IS_STATIC && (
              <Link href="/admin" className="hidden transition hover:text-accent-200 md:block">
                پنل مدیریت
              </Link>
            )}
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-50 border-b border-sand-200 bg-white/92 backdrop-blur-md">
        <div className="container-x flex h-[4.5rem] items-center gap-3 md:gap-6">
          <button
            type="button"
            className="btn btn-ghost h-10 w-10 p-0 lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="منوی اصلی"
          >
            <MenuIcon className="h-5 w-5" />
          </button>

          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-brand-700 to-brand-950 text-accent-300 shadow-[0_10px_24px_-14px_rgba(15,47,44,0.9)]">
              <BoltIcon className="h-6 w-6" />
            </span>
            <span className="leading-tight">
              <span className="block text-xl font-black tracking-tight text-brand-900">
                بَرقــام
              </span>
              <span className="block text-[10.5px] font-semibold text-ink-soft">
                فروشگاه لوازم خانگی
              </span>
            </span>
          </Link>

          <div ref={searchRef} className="relative hidden flex-1 md:block">
            <form onSubmit={submitSearch}>
              <div className="relative">
                <SearchIcon className="pointer-events-none absolute right-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-ink-soft/70" />
                <input
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setOpenSuggest(true);
                  }}
                  onFocus={() => setOpenSuggest(true)}
                  type="search"
                  placeholder="جستجو در بیش از ۳۵۰ محصول لوازم خانگی…"
                  className="field h-11 border-sand-200 bg-sand-50 pr-11 text-sm placeholder:text-ink-soft/60"
                  aria-label="جستجوی محصول"
                />
              </div>
            </form>

            {openSuggest && query.trim().length >= 2 && (
              <div className="absolute inset-x-0 top-[3.4rem] z-50 overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-[0_28px_60px_-30px_rgba(15,47,44,0.55)]">
                {suggestions.length === 0 ? (
                  <p className="px-4 py-5 text-sm text-ink-soft">
                    نتیجه‌ای برای «{query}» پیدا نشد.
                  </p>
                ) : (
                  <ul className="divide-y divide-sand-100">
                    {suggestions.map((s) => (
                      <li key={s.id}>
                        <Link
                          href={`/product/${s.slug}`}
                          className="flex items-center gap-3 px-3 py-2.5 transition hover:bg-sand-50"
                        >
                          <span className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-sand-100">
                            {s.image && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={s.image}
                                alt=""
                                className="h-full w-full object-cover"
                              />
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[13px] font-semibold text-ink">
                              {s.name}
                            </span>
                            <span className="block text-[11px] text-ink-soft">
                              {s.brand}
                            </span>
                          </span>
                          <span className="shrink-0 text-xs font-bold text-brand-700 tabular-nums">
                            {formatCompactToman(s.price)}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setOpenSuggest(false);
                    router.push(`/products?q=${encodeURIComponent(query.trim())}`);
                  }}
                  className="flex w-full items-center justify-center gap-2 bg-sand-50 py-2.5 text-xs font-bold text-brand-700 transition hover:bg-sand-100"
                >
                  مشاهده همه نتایج برای «{query}»
                </button>
              </div>
            )}
          </div>

          <div className="mr-auto flex items-center gap-1.5 md:gap-2">
            <Link
              href="/compare"
              className="btn btn-ghost relative h-10 w-10 p-0"
              aria-label="مقایسه محصولات"
            >
              <CompareIcon className="h-5 w-5" />
              {compare.length > 0 && (
                <span className="absolute -left-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-brand-700 px-1 text-[10px] font-bold text-white">
                  {compare.length.toLocaleString("fa-IR")}
                </span>
              )}
            </Link>
            <Link
              href="/wishlist"
              className="btn btn-ghost relative h-10 w-10 p-0"
              aria-label="علاقه‌مندی‌ها"
            >
              <HeartIcon className="h-5 w-5" />
              {wishlist.length > 0 && (
                <span className="absolute -left-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                  {wishlist.length.toLocaleString("fa-IR")}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="btn btn-primary relative h-10 gap-2 px-3.5 text-sm"
            >
              <CartIcon className="h-5 w-5" />
              <span className="hidden sm:block">سبد خرید</span>
              {cartCount > 0 && (
                <span className="grid h-5 min-w-5 place-items-center rounded-full bg-accent-400 px-1 text-[10px] font-black text-brand-950">
                  {cartCount.toLocaleString("fa-IR")}
                </span>
              )}
            </button>
          </div>
        </div>

        <nav className="hidden border-t border-sand-200 lg:block">
          <div className="container-x flex h-12 items-center gap-1 text-[13px] font-semibold">
            <div
              className="relative"
              onMouseEnter={() => setMegaOpen(true)}
              onMouseLeave={() => setMegaOpen(false)}
            >
              <button
                type="button"
                onClick={() => setMegaOpen((v) => !v)}
                className="flex h-9 items-center gap-2 rounded-xl bg-brand-900 px-4 text-sand-50 transition hover:bg-brand-800"
              >
                <MenuIcon className="h-4 w-4" />
                همه دسته‌بندی‌ها
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
              {megaOpen && (
                <div className="absolute inset-x-0 top-11 z-50 grid grid-cols-2 gap-2 rounded-2xl border border-sand-200 bg-white p-3 shadow-[0_30px_70px_-35px_rgba(15,47,44,0.6)] xl:grid-cols-3">
                  {categories.map((c) => {
                    const Icon = CATEGORY_ICONS[c.icon] ?? CATEGORY_ICONS.box;
                    return (
                      <Link
                        key={c.id}
                        href={`/products?category=${c.slug}`}
                        className="group flex items-center gap-3 rounded-xl p-2.5 transition hover:bg-sand-50"
                      >
                        <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-700 transition group-hover:bg-brand-100">
                          <Icon className="h-5 w-5" />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-[13px] font-bold text-ink">
                            {c.name}
                          </span>
                          <span className="block truncate text-[11px] text-ink-soft">
                            {c.count.toLocaleString("fa-IR")} کالا
                          </span>
                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            {NAV_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  "link-underline flex h-9 items-center gap-1.5 rounded-lg px-3 text-ink-soft transition hover:text-brand-800",
                  l.href.includes("discount") && "text-accent-600 hover:text-accent-700",
                )}
              >
                {l.icon && <l.icon className="h-4 w-4" />}
                {l.label}
              </Link>
            ))}

            <span className="mr-auto flex items-center gap-2 text-[11.5px] font-medium text-ink-soft">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-brand-50 text-brand-600">
                <BoltIcon className="h-3.5 w-3.5" />
              </span>
              {totalCategories.toLocaleString("fa-IR")} کالای اصل با گارانتی معتبر
            </span>
          </div>
        </nav>
      </header>

      {/* کشوی سبد خرید */}
      {cartOpen && (
        <div className="fixed inset-0 z-[70]">
          <button
            type="button"
            aria-label="بستن سبد"
            className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]"
            onClick={() => setCartOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 flex w-[min(94vw,26rem)] animate-fade-up flex-col bg-sand-50 shadow-2xl">
            <header className="flex items-center justify-between border-b border-sand-200 bg-white px-4 py-3.5">
              <h2 className="flex items-center gap-2 text-base font-extrabold text-ink">
                <CartIcon className="h-5 w-5 text-brand-700" />
                سبد خرید
                <span className="chip bg-sand-100 text-ink-soft">
                  {cartCount.toLocaleString("fa-IR")} کالا
                </span>
              </h2>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="grid h-9 w-9 place-items-center rounded-xl text-ink-soft transition hover:bg-sand-100"
                aria-label="بستن"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto p-4">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
                  <span className="grid h-16 w-16 place-items-center rounded-2xl bg-white text-brand-400 ring-1 ring-sand-200">
                    <CartIcon className="h-8 w-8" />
                  </span>
                  <p className="font-bold text-ink">سبد خرید شما خالی است</p>
                  <p className="max-w-xs text-xs text-ink-soft">
                    از میان یخچال، لباسشویی، تلویزیون و لوازم برقی خانگی انتخاب کنید.
                  </p>
                  <Link href="/products" className="btn btn-primary mt-2 px-4 py-2.5 text-sm">
                    شروع خرید
                  </Link>
                </div>
              ) : (
                <ul className="space-y-3">
                  {cart.map((line) => (
                    <li key={line.id} className="flex gap-3 rounded-2xl bg-white p-2.5 ring-1 ring-sand-200">
                      <Link
                        href={`/product/${line.slug}`}
                        className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-sand-100"
                      >
                        {line.image && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={line.image} alt="" className="h-full w-full object-cover" />
                        )}
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <Link
                          href={`/product/${line.slug}`}
                          className="line-clamp-2 text-[12.5px] font-bold leading-5 text-ink hover:text-brand-700"
                        >
                          {line.name}
                        </Link>
                        <span className="mt-0.5 text-[11px] text-ink-soft">{line.brand}</span>
                        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                          <div className="flex items-center gap-1 rounded-lg bg-sand-100 p-0.5">
                            <button
                              type="button"
                              onClick={() => setQty(line.id, line.qty + 1)}
                              className="grid h-7 w-7 place-items-center rounded-md bg-white text-brand-700 ring-1 ring-sand-200 transition hover:bg-brand-50"
                              aria-label="افزایش تعداد"
                            >
                              <PlusIcon className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-7 text-center text-xs font-bold tabular-nums">
                              {line.qty.toLocaleString("fa-IR")}
                            </span>
                            <button
                              type="button"
                              onClick={() => setQty(line.id, line.qty - 1)}
                              className="grid h-7 w-7 place-items-center rounded-md bg-white text-brand-700 ring-1 ring-sand-200 transition hover:bg-brand-50"
                              aria-label="کاهش تعداد"
                            >
                              <MinusIcon className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <span className="text-xs font-bold text-brand-800 tabular-nums">
                            {formatToman(line.price * line.qty)}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(line.id)}
                        className="h-7 w-7 shrink-0 self-start rounded-lg text-ink-soft/60 transition hover:bg-rose-50 hover:text-rose-600"
                        aria-label="حذف از سبد"
                      >
                        <TrashIcon className="mx-auto h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {cart.length > 0 && (
              <footer className="border-t border-sand-200 bg-white p-4">
                <div className="mb-3 flex items-center justify-between text-sm">
                  <span className="text-ink-soft">جمع کالاها</span>
                  <span className="text-lg font-extrabold text-brand-800 tabular-nums">
                    {formatToman(cartSubtotal)}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/cart"
                    onClick={() => setCartOpen(false)}
                    className="btn btn-ghost px-3 py-2.5 text-sm"
                  >
                    مشاهده سبد
                  </Link>
                  <Link href="/checkout" className="btn btn-primary px-3 py-2.5 text-sm">
                    ادامه فرآیند خرید
                  </Link>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    clearCart();
                    setCartOpen(false);
                  }}
                  className="mt-2 w-full text-center text-[11px] text-ink-soft/70 transition hover:text-rose-600"
                >
                  خالی کردن سبد خرید
                </button>
              </footer>
            )}
          </aside>
        </div>
      )}

      {/* منوی موبایل */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button
            type="button"
            aria-label="بستن منو"
            className="absolute inset-0 bg-ink/50 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute inset-y-0 right-0 flex w-[min(88vw,20rem)] flex-col overflow-y-auto bg-sand-50 p-4 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <span className="flex items-center gap-2 text-lg font-black text-brand-900">
                <BoltIcon className="h-5 w-5 text-accent-500" />
                بَرقــام
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="grid h-9 w-9 place-items-center rounded-xl bg-white text-ink-soft ring-1 ring-sand-200"
                aria-label="بستن منو"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={submitSearch} className="mb-4">
              <div className="relative">
                <SearchIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="field h-11 pr-10 text-sm"
                  placeholder="جستجوی محصول…"
                  aria-label="جستجو"
                />
              </div>
            </form>

            <p className="mb-2 text-[11px] font-bold text-ink-soft/70">دسته‌بندی‌ها</p>
            <ul className="mb-4 space-y-1">
              {categories.map((c) => {
                const Icon = CATEGORY_ICONS[c.icon] ?? CATEGORY_ICONS.box;
                return (
                  <li key={c.id}>
                    <Link
                      href={`/products?category=${c.slug}`}
                      className="flex items-center gap-3 rounded-xl bg-white p-2.5 ring-1 ring-sand-200"
                    >
                      <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-50 text-brand-700">
                        <Icon className="h-4.5 w-4.5" />
                      </span>
                      <span className="text-[13px] font-bold text-ink">{c.name}</span>
                      <span className="mr-auto text-[11px] text-ink-soft">
                        {c.count.toLocaleString("fa-IR")}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <p className="mb-2 text-[11px] font-bold text-ink-soft/70">دسترسی سریع</p>
            <ul className="space-y-1">
              {NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-ink-soft transition hover:bg-white"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
              {!IS_STATIC && (
                <li>
                  <Link
                    href="/admin"
                    className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-ink-soft transition hover:bg-white"
                  >
                    پنل مدیریت فروشگاه
                  </Link>
                </li>
              )}
            </ul>
          </aside>
        </div>
      )}
    </>
  );
}
