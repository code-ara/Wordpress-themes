"use client";

import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/components/store";
import {
  CartIcon,
  CheckIcon,
  MinusIcon,
  PlusIcon,
  TagIcon,
  ToolIcon,
  TrashIcon,
  TruckIcon,
} from "@/components/icons";
import { ProductCard } from "@/components/ProductCard";
import { EmptyState } from "@/components/ui";
import { cn, formatNumber, formatToman, shippingCost, FREE_SHIPPING_THRESHOLD, INSTALLATION_FEE } from "@/lib/format";
import { computeTotals } from "@/lib/pricing";
import { checkCoupon } from "@/lib/demo-bridge";
import type { ProductCardData } from "@/lib/types";

export function CartClient({ suggestions }: { suggestions: ProductCardData[] }) {
  const { cart, setQty, removeFromCart, cartSubtotal, clearCart } = useStore();
  const [couponCode, setCouponCode] = useState("");
  const [coupon, setCoupon] = useState<{ code: string; discount: number; percent: number } | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [loadingCoupon, setLoadingCoupon] = useState(false);
  const [installation, setInstallation] = useState(false);

  const totals = computeTotals(
    cart.map((l) => ({ price: l.price, qty: l.qty })),
    { discount: coupon?.discount ?? 0, installation },
  );

  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - (totals.subtotal - totals.discount),
  );
  const progress = Math.min(
    100,
    ((totals.subtotal - totals.discount) / FREE_SHIPPING_THRESHOLD) * 100,
  );

  async function applyCoupon(e: React.FormEvent) {
    e.preventDefault();
    setLoadingCoupon(true);
    setCouponError(null);
    try {
      const data = await checkCoupon(couponCode, totals.subtotal);
      if (!data.ok) {
        setCoupon(null);
        setCouponError(data.error ?? "کد تخفیف نامعتبر است");
      } else {
        setCoupon({
          code: data.code!,
          discount: data.discount ?? 0,
          percent: data.percent ?? 0,
        });
        setCouponError(null);
      }
    } catch {
      setCouponError("خطا در ارتباط با سرور");
    } finally {
      setLoadingCoupon(false);
    }
  }

  if (cart.length === 0) {
    return (
      <div className="container-x py-10">
        <EmptyState
          title="سبد خرید شما خالی است"
          description="لوازم خانگی برقی مورد نیازتان را از میان ۷ دسته‌بندی اصلی فروشگاه انتخاب کنید."
          icon={<CartIcon className="h-8 w-8" />}
          action={
            <div className="mt-2 flex flex-wrap justify-center gap-2">
              <Link href="/products" className="btn btn-primary px-5 py-2.5 text-sm">
                رفتن به فروشگاه
              </Link>
              <Link href="/products?sort=discount" className="btn btn-ghost px-5 py-2.5 text-sm">
                تخفیف‌های امروز
              </Link>
            </div>
          }
        />
        {suggestions.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-4 text-[16px] font-extrabold text-ink">پیشنهاد برقام برای شما</h2>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {suggestions.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  return (
    <div className="container-x py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-ink md:text-2xl">سبد خرید</h1>
          <p className="mt-1 text-[12.5px] text-ink-soft">
            {formatNumber(totals.itemCount)} کالا در سبد شما · جمع کالاها{" "}
            <span className="font-bold text-brand-800">{formatToman(cartSubtotal)}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/products" className="btn btn-ghost h-10 px-4 text-[12.5px]">
            ادامه خرید
          </Link>
          <button
            type="button"
            onClick={clearCart}
            className="btn h-10 gap-2 border border-rose-200 bg-rose-50 px-4 text-[12.5px] text-rose-700 hover:bg-rose-100"
          >
            <TrashIcon className="h-4 w-4" />
            خالی کردن سبد
          </button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div className="space-y-3">
          {cart.map((line) => (
            <article key={line.id} className="card-soft flex gap-4 p-3.5">
              <Link
                href={`/product/${line.slug}`}
                className="h-28 w-28 shrink-0 overflow-hidden rounded-2xl bg-sand-100"
              >
                {line.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={line.image} alt="" className="h-full w-full object-cover" />
                )}
              </Link>

              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={`/product/${line.slug}`}
                      className="line-clamp-2 text-[13.5px] font-bold leading-6 text-ink hover:text-brand-700"
                    >
                      {line.name}
                    </Link>
                    <p className="mt-1 text-[11.5px] text-ink-soft">
                      برند {line.brand}
                      {line.stock < 8 && (
                        <span className="mr-2 text-amber-700">
                          · تنها {formatNumber(line.stock)} عدد در انبار
                        </span>
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromCart(line.id)}
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-ink-soft/60 transition hover:bg-rose-50 hover:text-rose-600"
                    aria-label="حذف کالا"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
                  <div className="flex items-center gap-1 rounded-xl bg-sand-100 p-1">
                    <button
                      type="button"
                      onClick={() => setQty(line.id, line.qty + 1)}
                      disabled={line.qty >= line.stock}
                      className="grid h-8 w-8 place-items-center rounded-lg bg-white text-brand-700 ring-1 ring-sand-200 transition hover:bg-brand-50 disabled:opacity-40"
                      aria-label="افزایش"
                    >
                      <PlusIcon className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center text-[13px] font-bold tabular-nums">
                      {formatNumber(line.qty)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty(line.id, line.qty - 1)}
                      className="grid h-8 w-8 place-items-center rounded-lg bg-white text-brand-700 ring-1 ring-sand-200 transition hover:bg-brand-50"
                      aria-label="کاهش"
                    >
                      <MinusIcon className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="text-left">
                    {line.oldPrice && line.oldPrice > line.price && (
                      <p className="text-[11px] text-ink-soft/60 line-through tabular-nums">
                        {formatNumber(line.oldPrice * line.qty)}
                      </p>
                    )}
                    <p className="text-[15px] font-black text-brand-800 tabular-nums">
                      {formatToman(line.price * line.qty)}
                    </p>
                    <p className="text-[10.5px] text-ink-soft">
                      واحدی {formatNumber(line.price)} تومان
                    </p>
                  </div>
                </div>
              </div>
            </article>
          ))}

          <div className="rounded-2xl border border-dashed border-brand-200 bg-brand-50/50 p-4 text-[12px] leading-7 text-brand-900">
            <p className="flex items-center gap-2 font-bold">
              <TruckIcon className="h-4 w-4" />
              لوازم سنگین با باربری تخصصی ارسال می‌شوند
            </p>
            <p className="mt-1 text-brand-900/75">
              یخچال، لباسشویی، ظرفشویی و کولر گازی با بسته‌بندی کارخانه و بیمه محموله ارسال
              می‌شود. پیش از تحویل، سلامت بدنه را با مأمور باربری بررسی کنید.
            </p>
          </div>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-32">
          <div className="card-soft p-4">
            <h2 className="mb-3 text-[14px] font-extrabold text-ink">خلاصه سفارش</h2>

            <div className="mb-4">
              <div className="mb-1.5 flex items-center justify-between text-[11.5px]">
                <span className="text-ink-soft">
                  {remainingForFreeShipping > 0
                    ? `${formatToman(remainingForFreeShipping)} تا ارسال رایگان`
                    : "ارسال این سفارش رایگان است"}
                </span>
                {remainingForFreeShipping === 0 && (
                  <CheckIcon className="h-4 w-4 text-emerald-600" />
                )}
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-sand-200">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-brand-600 to-accent-400 transition-all duration-500"
                  style={{ width: `${Math.max(6, progress)}%` }}
                />
              </div>
            </div>

            <form onSubmit={applyCoupon} className="mb-4">
              <label
                htmlFor="coupon"
                className="mb-1.5 flex items-center gap-1.5 text-[12px] font-bold text-ink"
              >
                <TagIcon className="h-3.5 w-3.5 text-accent-600" />
                کد تخفیف
              </label>
              <div className="flex gap-2">
                <input
                  id="coupon"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="مثلاً BAHAR10"
                  dir="ltr"
                  className="field h-10 flex-1 text-[12px] tracking-wider"
                />
                <button
                  type="submit"
                  disabled={loadingCoupon || !couponCode}
                  className="btn btn-ghost h-10 px-4 text-[12px]"
                >
                  {loadingCoupon ? "…" : "اعمال"}
                </button>
              </div>
              {couponError && (
                <p className="mt-1.5 text-[11px] font-semibold text-rose-600">{couponError}</p>
              )}
              {coupon && (
                <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700">
                  <CheckIcon className="h-3.5 w-3.5" />
                  کد {coupon.code} اعمال شد ({formatNumber(coupon.percent)}٪)
                </p>
              )}
              <p className="mt-1.5 text-[10.5px] text-ink-soft/70">
                کدهای فعال: BAHAR10 · KHANEH5 · VIP20
              </p>
            </form>

            <label
              className={cn(
                "mb-4 flex cursor-pointer items-start gap-3 rounded-2xl border p-3 transition",
                installation ? "border-brand-300 bg-brand-50/60" : "border-sand-200 bg-sand-50",
              )}
            >
              <input
                type="checkbox"
                checked={installation}
                onChange={(e) => setInstallation(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-brand-700"
              />
              <span>
                <span className="flex items-center gap-1.5 text-[12.5px] font-bold text-ink">
                  <ToolIcon className="h-4 w-4 text-brand-600" />
                  نصب و راه‌اندازی توسط تکنسین
                </span>
                <span className="mt-0.5 block text-[11px] leading-6 text-ink-soft">
                  شامل نصب، تراز کردن، اتصال آب و برق و آموزش کار با دستگاه —{" "}
                  {formatToman(INSTALLATION_FEE)}
                </span>
              </span>
            </label>

            <dl className="space-y-2 border-t border-dashed border-sand-200 pt-3 text-[12.5px]">
              <div className="flex justify-between">
                <dt className="text-ink-soft">جمع کالاها</dt>
                <dd className="font-bold tabular-nums">{formatNumber(totals.subtotal)} تومان</dd>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <dt>تخفیف کد {coupon?.code}</dt>
                  <dd className="font-bold tabular-nums">{formatToman(totals.discount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-ink-soft">هزینه ارسال</dt>
                <dd className="font-bold tabular-nums">
                  {totals.shipping === 0 ? (
                    <span className="text-emerald-700">رایگان</span>
                  ) : (
                    `${formatNumber(totals.shipping)} تومان`
                  )}
                </dd>
              </div>
              {totals.installation > 0 && (
                <div className="flex justify-between">
                  <dt className="text-ink-soft">نصب و راه‌اندازی</dt>
                  <dd className="font-bold tabular-nums">
                    {formatNumber(totals.installation)} تومان
                  </dd>
                </div>
              )}
              <div className="flex items-end justify-between border-t border-sand-200 pt-3">
                <dt className="text-[13px] font-bold text-ink">مبلغ قابل پرداخت</dt>
                <dd className="text-lg font-black text-brand-800 tabular-nums">
                  {formatToman(totals.total)}
                </dd>
              </div>
            </dl>

            <Link
              href={`/checkout${coupon ? `?coupon=${coupon.code}` : ""}${
                installation ? `${coupon ? "&" : "?"}install=1` : ""
              }`}
              className="btn btn-primary mt-4 h-12 w-full text-[14px]"
            >
              ادامه فرآیند خرید
              <span aria-hidden>←</span>
            </Link>
            <p className="mt-2 text-center text-[10.5px] text-ink-soft/70">
              با کلیک روی دکمه بالا به درگاه امن بانکی یا صفحه ثبت سفارش منتقل می‌شوید.
            </p>
          </div>

          <div className="rounded-2xl bg-brand-950 p-4 text-sand-300">
            <p className="text-[12.5px] font-bold text-sand-50">نیاز به مشاوره دارید؟</p>
            <p className="mt-1 text-[11.5px] leading-6">
              کارشناسان برقام از ۹ صبح تا ۹ شب پاسخگوی شما هستند.
            </p>
            <a
              href="tel:02191009200"
              dir="ltr"
              className="btn btn-accent mt-3 h-9 w-full text-[12.5px]"
            >
              ۰۲۱-۹۱۰۰۹۲۰۰
            </a>
          </div>
        </aside>
      </div>

      {suggestions.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-4 text-[16px] font-extrabold text-ink">
            معمولاً همراه این سفارش خریده می‌شود
          </h2>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {suggestions.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}


