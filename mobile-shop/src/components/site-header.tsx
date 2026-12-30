"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/lib/cart-context";
import { STORE } from "@/lib/config";
import { faDigits } from "@/lib/format";

type CategoryLink = { id: number; name: string; slug: string; icon: string };

export function SiteHeader({
  categories,
  isAdmin,
}: {
  categories: CategoryLink[];
  isAdmin: boolean;
}) {
  const { count, ready } = useCart();
  const pathname = usePathname();
  const router = useRouter();
  const [query, setQuery] = useState("");

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 border-b border-ink-100 bg-white/95 backdrop-blur">
      <div className="bg-ink-900 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 text-[11px] sm:text-xs">
          <p className="flex items-center gap-2">
            <span className="text-accent-500">✦</span>
            ارسال رایگان برای خریدهای بالای{" "}
            <span className="font-semibold text-accent-500">۱۰ میلیون تومان</span>
          </p>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-white/60">پشتیبانی ۷ روز هفته:</span>
            <span className="font-semibold tracking-wide">{STORE.phone}</span>
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-4 px-4 py-4">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-xl text-white shadow-lg shadow-brand-500/30">
            📱
          </span>
          <span className="leading-tight">
            <span className="block text-lg font-extrabold text-ink-900">{STORE.name}</span>
            <span className="block text-[11px] text-ink-600/70">MobileShop · فروشگاه موبایل</span>
          </span>
        </Link>

        <form
          className="order-3 flex min-w-full flex-1 items-center gap-2 rounded-2xl border border-ink-100 bg-ink-50 px-3 py-2 transition focus-within:border-brand-400 focus-within:bg-white sm:order-none sm:min-w-0"
          onSubmit={(event) => {
            event.preventDefault();
            const trimmed = query.trim();
            router.push(trimmed ? `/products?q=${encodeURIComponent(trimmed)}` : "/products");
          }}
        >
          <span className="text-ink-600/60">🔍</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="جستجوی گوشی، برند یا لوازم جانبی..."
            className="w-full bg-transparent text-sm outline-none placeholder:text-ink-600/40"
            aria-label="جستجو در محصولات"
          />
          <button
            type="submit"
            className="hidden rounded-xl bg-ink-900 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-600 sm:block"
          >
            جستجو
          </button>
        </form>

        <div className="ms-auto flex items-center gap-2">
          {isAdmin && (
            <Link
              href="/admin"
              className="hidden rounded-xl border border-ink-100 px-3 py-2 text-xs font-semibold text-ink-700 transition hover:border-brand-400 hover:text-brand-600 md:block"
            >
              پیشخوان وردپرس
            </Link>
          )}
          <Link
            href="/cart"
            className="relative flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600"
          >
            <span>🛒</span>
            <span>سبد خرید</span>
            {ready && count > 0 && (
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-accent-500 px-1 text-[11px] font-bold text-ink-900">
                {faDigits(count)}
              </span>
            )}
          </Link>
        </div>
      </div>

      <nav className="border-t border-ink-100 bg-white">
        <div className="no-scrollbar mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 py-2 text-sm">
          <Link
            href="/"
            className={`shrink-0 rounded-xl px-3 py-1.5 font-medium transition ${
              isActive("/") ? "bg-brand-50 text-brand-700" : "text-ink-700 hover:bg-ink-50"
            }`}
          >
            صفحه اصلی
          </Link>
          <Link
            href="/products"
            className={`shrink-0 rounded-xl px-3 py-1.5 font-medium transition ${
              isActive("/products") && !pathname.includes("category")
                ? "bg-brand-50 text-brand-700"
                : "text-ink-700 hover:bg-ink-50"
            }`}
          >
            همه محصولات
          </Link>
          <span className="mx-1 h-4 w-px shrink-0 bg-ink-100" />
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/products?category=${category.slug}`}
              className="shrink-0 rounded-xl px-3 py-1.5 font-medium text-ink-700 transition hover:bg-ink-50"
            >
              <span className="me-1.5">{category.icon}</span>
              {category.name}
            </Link>
          ))}
          <Link
            href="/products?sort=discount"
            className="shrink-0 rounded-xl px-3 py-1.5 font-semibold text-rose-600 transition hover:bg-rose-50"
          >
            🔥 تخفیف‌های ویژه
          </Link>
        </div>
      </nav>
    </header>
  );
}
