"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { useCart } from "@/components/CartContext";
import { ProductCard } from "@/components/ProductCard";
import {
  ArrowLeft,
  CartIcon,
  CheckIcon,
  MinusIcon,
  PlusIcon,
  ShieldIcon,
  TagIcon,
  TrashIcon,
  TruckIcon,
} from "@/components/Icons";
import type { ProductData } from "@/lib/types";
import { FREE_SHIPPING_THRESHOLD, formatNumber, formatPrice } from "@/lib/utils";

export function CartPageView({ suggestions }: { suggestions: ProductData[] }) {
  const {
    items,
    setQty,
    removeItem,
    subtotal,
    discount,
    shipping,
    total,
    count,
    coupon,
    applyCoupon,
    removeCoupon,
    toast,
  } = useCart();

  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);

  const submitCoupon = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    const result = await applyCoupon(code);
    setBusy(false);
    toast(result.message, result.ok ? "success" : "error");
    if (result.ok) setCode("");
  };

  if (items.length === 0) {
    return (
      <div className="container-x py-16">
        <div className="card mx-auto flex max-w-lg flex-col items-center gap-4 px-6 py-14 text-center">
          <span className="grid size-20 place-items-center rounded-full bg-brand-50 text-brand-400">
            <CartIcon className="size-9" />
          </span>
          <div>
            <h1 className="text-xl font-black text-plum-950">سبد خرید شما خالی است</h1>
            <p className="mt-2 text-[13px] leading-7 text-plum-500">
              هنوز محصولی انتخاب نکرده‌اید. از میان دسته‌بندی‌های فروشگاه، بهترین‌ها را برای خودتان
              بچینید.
            </p>
          </div>
          <Link href="/shop" className="btn btn-primary h-12 px-7 text-sm">
            رفتن به فروشگاه
            <ArrowLeft className="size-4.5" />
          </Link>
        </div>

        {suggestions.length > 0 && (
          <section className="mt-14">
            <h2 className="section-title text-center">پیشنهاد رُژان برای شما</h2>
            <div className="mt-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {suggestions.map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - (subtotal - discount));

  return (
    <div className="container-x py-8">
      <nav className="flex items-center gap-2 text-[12px] text-plum-500">
        <Link href="/" className="hover:text-brand-600">
          خانه
        </Link>
        <ArrowLeft className="size-3.5 opacity-40" />
        <span className="font-bold text-plum-800">سبد خرید</span>
      </nav>

      <header className="mt-4 flex flex-wrap items-end justify-between gap-3 border-b border-plum-100 pb-6">
        <div>
          <h1 className="text-[clamp(1.4rem,3vw,2rem)] font-black text-plum-950">سبد خرید شما</h1>
          <p className="mt-1.5 text-[13px] text-plum-500">
            {formatNumber(count)} کالا در سبد • {formatNumber(items.length)} محصول متفاوت
          </p>
        </div>
        <Link href="/shop" className="btn btn-ghost h-11 px-5 text-[13px]">
          افزودن محصول دیگر
        </Link>
      </header>

      <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-4">
          {remaining > 0 && (
            <div className="card flex items-center gap-3 p-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600">
                <TruckIcon className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[12.5px] font-bold text-plum-800">
                  {formatPrice(remaining)} تومان تا ارسال رایگان
                </p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-plum-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-l from-brand-500 to-gold-400 transition-all"
                    style={{
                      width: `${Math.min(100, Math.round(((subtotal - discount) / FREE_SHIPPING_THRESHOLD) * 100))}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {items.map((item) => (
            <article key={item.key} className="card flex flex-col gap-4 p-4 sm:flex-row">
              <Link href={`/product/${item.slug}`} className="shrink-0">
                <Image
                  src={item.image}
                  alt={item.name}
                  width={240}
                  height={240}
                  className="size-28 rounded-2xl object-cover sm:size-32"
                />
              </Link>

              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11.5px] font-bold text-brand-600">{item.brand}</p>
                    <Link
                      href={`/product/${item.slug}`}
                      className="block text-[14px] font-extrabold text-plum-900 transition hover:text-brand-700"
                    >
                      {item.name}
                    </Link>
                    {item.shade && (
                      <p className="mt-1 text-[11.5px] text-plum-500">رنگ انتخابی: {item.shade}</p>
                    )}
                    <p className="mt-1 flex items-center gap-1 text-[11.5px] font-semibold text-emerald-600">
                      <CheckIcon className="size-3.5" />
                      موجود در انبار
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      removeItem(item.key);
                      toast("محصول از سبد حذف شد", "error");
                    }}
                    className="btn size-9 border border-plum-200 text-plum-400 hover:border-rose-300 hover:text-rose-500"
                    aria-label="حذف محصول"
                  >
                    <TrashIcon className="size-4.5" />
                  </button>
                </div>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
                  <div className="flex items-center gap-1 rounded-full border border-plum-200 bg-white p-1">
                    <button
                      type="button"
                      onClick={() => setQty(item.key, item.qty + 1)}
                      className="btn size-8 text-plum-700 hover:text-brand-600"
                      aria-label="افزایش"
                    >
                      <PlusIcon className="size-4" />
                    </button>
                    <span className="min-w-7 text-center text-[13.5px] font-black text-plum-950">
                      {item.qty.toLocaleString("fa-IR")}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty(item.key, item.qty - 1)}
                      className="btn size-8 text-plum-700 hover:text-rose-500"
                      aria-label="کاهش"
                    >
                      <MinusIcon className="size-4" />
                    </button>
                  </div>

                  <div className="text-left">
                    {item.qty > 1 && (
                      <p className="text-[11px] text-plum-400">
                        {formatPrice(item.price)} × {item.qty.toLocaleString("fa-IR")}
                      </p>
                    )}
                    <p className="text-[16px] font-black text-plum-950">
                      {formatPrice(item.price * item.qty)}
                      <span className="ms-1 text-[11px] font-semibold text-plum-400">تومان</span>
                    </p>
                  </div>
                </div>
              </div>
            </article>
          ))}

          {suggestions.length > 0 && (
            <section className="pt-4">
              <h2 className="text-[15px] font-extrabold text-plum-950">این‌ها را هم دوست داشته‌اید</h2>
              <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                {suggestions.map((product) => (
                  <ProductCard key={product.slug} product={product} />
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="lg:sticky lg:top-36 lg:self-start">
          <div className="card p-5">
            <h2 className="text-[15px] font-extrabold text-plum-950">خلاصه سفارش</h2>

            {coupon ? (
              <div className="mt-4 flex items-center justify-between rounded-2xl bg-emerald-50 px-3.5 py-2.5 text-[12px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                <span className="flex items-center gap-1.5">
                  <TagIcon className="size-4" />
                  {coupon.code} ({coupon.percent.toLocaleString("fa-IR")}٪)
                </span>
                <button type="button" onClick={removeCoupon} className="underline">
                  حذف
                </button>
              </div>
            ) : (
              <form onSubmit={submitCoupon} className="mt-4 flex gap-2">
                <input
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  placeholder="کد تخفیف دارید؟"
                  className="field h-11 rounded-xl text-[12.5px]"
                />
                <button type="submit" disabled={busy} className="btn btn-ghost h-11 shrink-0 px-4 text-[12.5px]">
                  {busy ? "…" : "اعمال"}
                </button>
              </form>
            )}

            <dl className="mt-5 space-y-2.5 text-[13px]">
              <div className="flex justify-between text-plum-600">
                <dt>جمع کالاها ({formatNumber(count)})</dt>
                <dd className="font-bold text-plum-800">{formatPrice(subtotal)} تومان</dd>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <dt>تخفیف محصولات</dt>
                  <dd className="font-bold">−{formatPrice(discount)} تومان</dd>
                </div>
              )}
              <div className="flex justify-between text-plum-600">
                <dt>هزینه ارسال</dt>
                <dd className="font-bold text-plum-800">
                  {shipping === 0 ? "رایگان" : `${formatPrice(shipping)} تومان`}
                </dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-dashed border-plum-200 pt-3">
                <dt className="text-[14px] font-black text-plum-950">مبلغ قابل پرداخت</dt>
                <dd className="text-lg font-black text-brand-700">
                  {formatPrice(total)}
                  <span className="ms-1 text-[11px] font-bold">تومان</span>
                </dd>
              </div>
            </dl>

            <Link href="/checkout" className="btn btn-primary mt-5 h-13 w-full text-sm">
              ادامه فرآیند خرید
              <ArrowLeft className="size-4.5" />
            </Link>

            <div className="mt-4 space-y-2 text-[11.5px] text-plum-500">
              <p className="flex items-center gap-1.5">
                <ShieldIcon className="size-4 text-brand-500" />
                ضمانت بازگشت کالا تا ۷ روز
              </p>
              <p className="flex items-center gap-1.5">
                <TruckIcon className="size-4 text-brand-500" />
                ارسال رایگان بالای {formatPrice(FREE_SHIPPING_THRESHOLD)} تومان
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
