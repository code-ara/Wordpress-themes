"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/components/cart-context";
import { formatToman, toFaDigits } from "@/lib/format";

type NavCategory = { slug: string; name: string; icon: string };

export function SiteHeader({ categories }: { categories: NavCategory[] }) {
  const { count, subtotal } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [term, setTerm] = useState("");
  const router = useRouter();
  const pathname = usePathname();

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const q = term.trim();
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
    setMobileOpen(false);
    setSearchOpen(false);
  };

  const navLinks = [
    { href: "/", label: "خانه" },
    { href: "/shop", label: "فروشگاه" },
    { href: "/blog", label: "مجله طلا" },
    { href: "/about", label: "درباره ما" },
    { href: "/contact", label: "تماس با ما" },
  ];

  return (
    <header className="sticky top-0 z-50">
      {/* utility bar */}
      <div className="bg-ink text-gold-100 text-[13px]">
        <div className="container-shop flex h-10 items-center justify-between">
          <div className="flex items-center gap-4">
            <a href="tel:02155667788" className="hover:text-gold-300">
              ☎ ۰۲۱-۵۵۶۶۷۷۸۸
            </a>
            <span className="hidden sm:inline">ارسال بیمه‌شده به سراسر ایران</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/admin" className="hover:text-gold-300">
              ورود مدیر
            </Link>
            <Link href="/order/lookup" className="hover:text-gold-300">
              پیگیری سفارش
            </Link>
          </div>
        </div>
      </div>

      {/* main bar */}
      <div className="border-b border-cream-dark bg-white/95 backdrop-blur">
        <div className="container-shop flex h-[74px] items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-gold-300 to-gold-600 text-lg font-black text-[#241a09]">
              ن
            </span>
            <span className="leading-tight">
              <span className="block text-lg font-black text-ink">گالری طلا نگین</span>
              <span className="block text-[11px] font-bold tracking-wide text-gold-600">
                NEGIN GOLD &amp; JEWELRY
              </span>
            </span>
          </Link>

          <form onSubmit={submitSearch} className="hidden flex-1 max-w-md lg:block">
            <div className="relative">
              <input
                value={term}
                onChange={(event) => setTerm(event.target.value)}
                placeholder="جستجوی محصول، مثلاً گردنبند ماهتاب…"
                className="form-input pl-12"
                aria-label="جستجوی محصولات"
              />
              <button
                type="submit"
                className="absolute top-1/2 left-1.5 -translate-y-1/2 rounded-lg bg-gold-500 px-3 py-1.5 text-sm font-bold text-white"
              >
                جستجو
              </button>
            </div>
          </form>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              className="btn btn-outline !px-3 !py-2 lg:hidden"
              aria-label="جستجو"
            >
              🔍
            </button>
            <Link href="/cart" className="btn btn-dark !px-4 !py-2.5 relative">
              <span>🛒 سبد خرید</span>
              {count > 0 ? (
                <span className="absolute -top-2 -left-2 grid h-6 w-6 place-items-center rounded-full bg-gold-400 text-xs font-black text-[#241a09]">
                  {toFaDigits(count)}
                </span>
              ) : null}
              <span className="hidden text-[12px] font-normal sm:inline">
                {subtotal > 0 ? `${formatToman(subtotal)} ت` : "خالی"}
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="btn btn-outline !px-3 !py-2 md:hidden"
              aria-label="منو"
            >
              ☰
            </button>
          </div>
        </div>

        {searchOpen ? (
          <div className="container-shop pb-3 lg:hidden">
            <form onSubmit={submitSearch} className="flex gap-2">
              <input
                value={term}
                onChange={(event) => setTerm(event.target.value)}
                placeholder="جستجو در محصولات…"
                className="form-input"
              />
              <button type="submit" className="btn btn-gold">
                جستجو
              </button>
            </form>
          </div>
        ) : null}
      </div>

      {/* nav */}
      <nav className="border-b border-cream-dark bg-cream">
        <div className="container-shop flex items-center gap-1 overflow-x-auto no-scrollbar py-1.5 text-sm font-bold">
          {navLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`shrink-0 rounded-lg px-3 py-2 transition ${
                  active ? "bg-gold-100 text-gold-800" : "text-ink-soft hover:bg-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <span className="mx-2 h-5 w-px bg-cream-dark" />
          {categories.map((category) => (
            <Link
              key={category.slug}
              href={`/shop?category=${category.slug}`}
              className="shrink-0 rounded-lg px-3 py-2 text-ink-soft transition hover:bg-white"
            >
              {category.icon} {category.name}
            </Link>
          ))}
        </div>
      </nav>

      {mobileOpen ? (
        <div className="border-b border-cream-dark bg-white p-4 md:hidden">
          <div className="grid gap-2 text-sm font-bold">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg bg-cream px-3 py-2"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 mb-1 text-xs font-black text-gold-700">دسته‌بندی محصولات</div>
            <div className="grid grid-cols-2 gap-2">
              {categories.map((category) => (
                <Link
                  key={category.slug}
                  href={`/shop?category=${category.slug}`}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg border border-cream-dark px-3 py-2"
                >
                  {category.icon} {category.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
