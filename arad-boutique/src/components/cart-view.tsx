"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { ChevronLeft, Minus, Plus, ShoppingBag, Tag, Trash2, Truck, X } from "lucide-react";
import { FREE_SHIPPING_THRESHOLD, type CouponInfo } from "@/lib/constants";
import { asset, formatNumber, formatPrice, IS_STATIC, toFaDigits } from "@/lib/format";
import { validateStaticCoupon } from "@/lib/static-orders";
import { CheckoutSteps } from "./checkout-steps";
import { useStore } from "./store-context";

export function CartView() {
  const { items, subtotal, updateQuantity, removeItem, coupon, setCoupon, discount, hydrated, notify, syncCart } =
    useStore();
  const [code, setCode] = useState("");
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    if (hydrated) void syncCart();
  }, [hydrated, syncCart]);

  const applyCoupon = async (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    if (IS_STATIC) {
      const res = validateStaticCoupon(code, subtotal);
      if (!res.ok) { notify(res.error, "error"); return; }
      setCoupon(res.coupon);
      setCode("");
      notify(res.message);
      return;
    }
    setApplying(true);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal }),
      });
      const data = (await res.json()) as { coupon?: CouponInfo; error?: string; message?: string };
      if (!res.ok || !data.coupon) throw new Error(data.error || "کد تخفیف نامعتبر است.");
      setCoupon(data.coupon);
      setCode("");
      notify(data.message || "کد تخفیف اعمال شد.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "کد تخفیف نامعتبر است.", "error");
    } finally {
      setApplying(false);
    }
  };

  if (!hydrated) {
    return (
      <div className="container-x py-16">
        <div className="h-64 animate-pulse rounded-2xl bg-stone-100" />
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="container-x py-16">
        <CheckoutSteps current={0} />
        <div className="mx-auto flex max-w-lg flex-col items-center rounded-2xl border border-stone-200 bg-white p-10 text-center">
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-cream">
            <ShoppingBag size={40} className="text-brand-500" />
          </div>
          <h2 className="mt-6 text-xl font-bold">سبد خرید شما در حال حاضر خالی است.</h2>
          <p className="mt-2 text-sm text-stone-500">قبل از تسویه حساب، باید چند محصول را به سبد خرید خود اضافه کنید.</p>
          <Link href="/shop" className="btn btn-dark mt-8 px-8">
            بازگشت به فروشگاه
          </Link>
        </div>
      </div>
    );
  }

  const couponBelowMin = coupon && subtotal < coupon.minTotal;
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - (subtotal - discount));

  return (
    <div className="container-x py-12">
      <CheckoutSteps current={0} />
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div>
          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
            <div className="hidden grid-cols-[1fr_130px_130px_140px_40px] gap-4 border-b border-stone-200 bg-stone-50 px-6 py-3 text-sm font-bold text-stone-600 md:grid">
              <span>محصول</span>
              <span>قیمت</span>
              <span>تعداد</span>
              <span>جمع جزء</span>
              <span />
            </div>
            <ul className="divide-y divide-stone-100">
              {items.map((item) => (
                <li
                  key={item.key}
                  className="grid grid-cols-[80px_1fr] gap-4 p-5 md:grid-cols-[1fr_130px_130px_140px_40px] md:items-center md:px-6"
                >
                  <div className="contents md:flex md:items-center md:gap-4">
                    <Link href={`/product/${item.slug}`} className="row-span-2 md:row-span-1">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={asset(item.image)} alt={item.name} className="h-24 w-20 rounded-lg object-cover" />
                    </Link>
                    <div className="min-w-0">
                      <Link href={`/product/${item.slug}`} className="text-sm font-bold leading-6 hover:text-brand-600">
                        {item.name}
                      </Link>
                      <p className="mt-1 text-xs text-stone-500">
                        {[item.size && `سایز: ${toFaDigits(item.size)}`, item.color && `رنگ: ${item.color}`]
                          .filter(Boolean)
                          .join(" | ")}
                      </p>
                    </div>
                  </div>
                  <div className="col-start-2 flex flex-wrap items-center justify-between gap-3 md:contents">
                    <span className="text-sm">
                      {item.regularPrice > item.price && (
                        <del className="me-1 block text-xs text-stone-400">{formatNumber(item.regularPrice)}</del>
                      )}
                      {formatNumber(item.price)} <span className="text-xs text-stone-500">تومان</span>
                    </span>
                    <div className="flex w-fit items-center rounded-md border border-stone-300">
                      <button
                        onClick={() => updateQuantity(item.key, item.quantity + 1)}
                        className="p-2 hover:bg-stone-100"
                        aria-label="افزایش"
                      >
                        <Plus size={14} />
                      </button>
                      <span className="w-9 text-center text-sm font-bold">{toFaDigits(item.quantity)}</span>
                      <button
                        onClick={() => updateQuantity(item.key, item.quantity - 1)}
                        className="p-2 hover:bg-stone-100"
                        aria-label="کاهش"
                      >
                        <Minus size={14} />
                      </button>
                    </div>
                    <span className="text-sm font-bold">
                      {formatNumber(item.price * item.quantity)} <span className="text-xs font-normal">تومان</span>
                    </span>
                    <button
                      onClick={() => removeItem(item.key)}
                      className="rounded-md p-2 text-stone-400 transition hover:bg-red-50 hover:text-red-600"
                      aria-label="حذف از سبد"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <form onSubmit={applyCoupon} className="flex w-full max-w-md gap-2">
              <div className="relative flex-1">
                <Tag size={16} className="absolute start-3 top-1/2 -translate-y-1/2 text-stone-400" />
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="کد تخفیف (مثلاً ARAD10)"
                  className="field ps-9"
                  dir="ltr"
                  aria-label="کد تخفیف"
                />
              </div>
              <button disabled={applying} className="btn btn-dark shrink-0">
                {applying ? "…" : "اعمال کد تخفیف"}
              </button>
            </form>
            <Link href="/shop" className="flex items-center gap-1 text-sm font-semibold text-stone-600 hover:text-ink">
              ادامه خرید
              <ChevronLeft size={16} />
            </Link>
          </div>
        </div>

        <aside className="h-fit rounded-2xl border border-stone-200 bg-white p-6 lg:sticky lg:top-36">
          <h2 className="mb-5 text-lg font-bold">جمع کل سبد خرید</h2>
          <dl className="space-y-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-stone-600">جمع جزء</dt>
              <dd className="font-semibold">{formatPrice(subtotal)}</dd>
            </div>
            {coupon && (
              <div className="flex items-start justify-between gap-2">
                <dt className="text-stone-600">
                  کد تخفیف: <b dir="ltr">{coupon.code}</b>
                  <button
                    onClick={() => setCoupon(null)}
                    className="ms-2 inline-flex items-center text-xs text-red-600 hover:underline"
                  >
                    <X size={12} /> حذف
                  </button>
                  {couponBelowMin && (
                    <span className="mt-1 block text-xs text-amber-600">
                      حداقل خرید برای این کد {formatPrice(coupon.minTotal)} است.
                    </span>
                  )}
                </dt>
                <dd className="font-semibold text-green-700">{discount > 0 ? `− ${formatPrice(discount)}` : "۰"}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-stone-600">حمل و نقل</dt>
              <dd className="text-xs text-stone-500">در مرحله بعد محاسبه می‌شود</dd>
            </div>
            <div className="rounded-lg bg-cream p-3 text-xs leading-6">
              <Truck size={15} className="me-1 inline text-brand-600" />
              {remaining > 0 ? (
                <>با افزودن {formatPrice(remaining)} دیگر، ارسال پستی رایگان می‌شود.</>
              ) : (
                <b className="text-green-700">ارسال پستی این سفارش رایگان است.</b>
              )}
            </div>
            <div className="flex justify-between border-t border-stone-200 pt-4 text-base">
              <dt className="font-bold">مجموع</dt>
              <dd className="font-extrabold">{formatPrice(subtotal - discount)}</dd>
            </div>
          </dl>
          <Link href="/checkout" className="btn btn-dark mt-6 w-full py-3.5 text-[15px]">
            ادامه جهت تسویه حساب
          </Link>
        </aside>
      </div>
    </div>
  );
}
