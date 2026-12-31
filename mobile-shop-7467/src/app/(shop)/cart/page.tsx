"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/lib/cart-context";
import { STORE } from "@/lib/config";
import { faDigits, formatToman } from "@/lib/format";

export default function CartPage() {
  const { items, ready, subtotal, updateQuantity, removeItem, count } = useCart();
  const freeShipping = subtotal >= STORE.freeShippingThreshold;
  const remaining = Math.max(0, STORE.freeShippingThreshold - subtotal);

  if (!ready) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-ink-600/60">
        در حال بارگذاری سبد خرید...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <div className="rounded-3xl border border-dashed border-ink-100 bg-white p-12 text-center">
          <p className="text-5xl">🛒</p>
          <h1 className="mt-5 text-xl font-extrabold text-ink-900">سبد خرید شما خالی است</h1>
          <p className="mt-3 text-sm leading-7 text-ink-600/70">
            هنوز محصولی انتخاب نکرده‌اید. از میان پرچمداران و لوازم جانبی موجود در فروشگاه انتخاب
            کنید.
          </p>
          <Link
            href="/products"
            className="mt-7 inline-block rounded-2xl bg-brand-500 px-7 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600"
          >
            رفتن به فروشگاه
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8">
      <h1 className="text-2xl font-extrabold text-ink-900">سبد خرید</h1>
      <p className="mt-2 text-xs text-ink-600/60">
        {faDigits(count)} کالا در سبد خرید شما قرار دارد
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center gap-4 rounded-3xl border border-ink-100 bg-white p-4"
            >
              <Link
                href={`/products/${item.slug}`}
                className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-ink-50"
              >
                <Image
                  src={item.imageUrl}
                  alt={item.name}
                  fill
                  sizes="96px"
                  className="object-contain p-2"
                />
              </Link>

              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold text-brand-600">{item.brand}</p>
                <Link
                  href={`/products/${item.slug}`}
                  className="mt-1 line-clamp-2 block text-sm font-semibold leading-6 text-ink-900 hover:text-brand-600"
                >
                  {item.name}
                </Link>
                <p className="mt-2 text-sm font-extrabold text-ink-900">
                  {formatToman(item.price)}
                </p>
              </div>

              <div className="flex items-center gap-1 rounded-2xl border border-ink-100 p-1">
                <button
                  type="button"
                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  className="grid h-8 w-8 place-items-center rounded-xl bg-ink-50 text-lg font-bold text-ink-700 transition hover:bg-brand-50 hover:text-brand-600"
                  aria-label="افزایش تعداد"
                >
                  +
                </button>
                <span className="w-8 text-center text-sm font-bold">
                  {faDigits(item.quantity)}
                </span>
                <button
                  type="button"
                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  className="grid h-8 w-8 place-items-center rounded-xl bg-ink-50 text-lg font-bold text-ink-700 transition hover:bg-brand-50 hover:text-brand-600"
                  aria-label="کاهش تعداد"
                >
                  −
                </button>
              </div>

              <button
                type="button"
                onClick={() => removeItem(item.id)}
                className="rounded-xl px-3 py-2 text-[11px] font-semibold text-rose-600 transition hover:bg-rose-50"
              >
                حذف
              </button>
            </div>
          ))}

          <Link
            href="/products"
            className="inline-block rounded-2xl border border-ink-100 bg-white px-5 py-2.5 text-xs font-semibold text-ink-700 transition hover:border-brand-400 hover:text-brand-600"
          >
            ← ادامه خرید
          </Link>
        </div>

        <aside className="h-fit space-y-4 rounded-3xl border border-ink-100 bg-white p-6 lg:sticky lg:top-40">
          <h2 className="text-sm font-bold text-ink-900">خلاصه سفارش</h2>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-ink-600/70">جمع کالاها</span>
              <span className="font-semibold text-ink-900">{formatToman(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-ink-600/70">هزینه ارسال</span>
              <span className="font-semibold text-ink-900">
                {freeShipping ? "رایگان" : `از ${formatToman(STORE.shippingCosts.standard)}`}
              </span>
            </div>
            <div className="border-t border-ink-100 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-ink-900">مبلغ قابل پرداخت</span>
                <span className="text-base font-extrabold text-brand-600">
                  {formatToman(subtotal)}
                </span>
              </div>
              <p className="mt-1 text-[10px] text-ink-600/50">
                هزینه ارسال و تخفیف کد کوپن در مرحله پرداخت محاسبه می‌شود.
              </p>
            </div>
          </div>

          {!freeShipping && (
            <div className="rounded-2xl bg-amber-50 p-3 text-[11px] leading-5 text-amber-800">
              با خرید {formatToman(remaining)} بیشتر، ارسال شما رایگان می‌شود. 🚚
            </div>
          )}

          <Link
            href="/checkout"
            className="block rounded-2xl bg-brand-500 px-5 py-3 text-center text-sm font-bold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600"
          >
            ادامه و ثبت سفارش
          </Link>

          <ul className="space-y-2 border-t border-ink-100 pt-4 text-[11px] text-ink-600/60">
            <li>✓ ضمانت اصالت و سلامت کالا</li>
            <li>✓ امکان پرداخت در محل</li>
            <li>✓ پشتیبانی ۷ روز هفته</li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
