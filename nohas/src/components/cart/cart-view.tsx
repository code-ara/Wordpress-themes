"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2, Truck } from "lucide-react";
import type { ProductData } from "@/data/catalog-data";
import { useShop } from "@/components/shop-provider";
import {
  FREE_SHIPPING_THRESHOLD,
  faNum,
  priceFa,
  toman,
} from "@/lib/format";
import { ProductCard } from "@/components/product-card";

export function CartView({ suggestions }: { suggestions: ProductData[] }) {
  const {
    cart,
    subtotal,
    updateQty,
    removeFromCart,
    couponCode,
    discountAmount,
    discountPercent,
    applyCoupon,
    removeCoupon,
    baseShipping,
  } = useShop();

  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  const doApply = (c: string) => {
    const res = applyCoupon(c);
    setMsg({ ok: res.ok, text: res.message });
    if (res.ok) setCode("");
  };

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-[1360px] px-5 py-16 md:px-10 md:py-24">
        <div className="border border-ink bg-paper-2 p-10 text-center hard-shadow-sm md:p-16">
          <ShoppingBag className="mx-auto h-14 w-14 text-clay" strokeWidth={1.2} />
          <h1 className="mt-5 font-serif text-4xl font-bold md:text-5xl">سبد خرید شما خالی است</h1>
          <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-ink-soft">
            هنوز چیزی به سبد اضافه نکرده‌اید. از شش درِ فروشگاه یکی را بردارید و وارد شوید.
          </p>
          <Link
            href="/shop"
            className="mt-8 inline-flex items-center gap-2 border border-ink bg-clay px-8 py-4 text-sm font-bold text-paper hard-shadow-sm"
          >
            رفتن به فروشگاه
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-20">
          <h2 className="mb-8 font-serif text-3xl font-bold">برای شروع خوب هستند</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {suggestions.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const total = subtotal - discountAmount + baseShipping;

  return (
    <div className="mx-auto max-w-[1360px] px-5 py-12 md:px-10 md:py-16">
      <div className="mb-10">
        <p className="text-xs font-bold text-clay">خانه / سبد خرید</p>
        <h1 className="mt-2 font-serif text-5xl font-bold">سبد خرید شما</h1>
      </div>

      <div className="grid items-start gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {/* هشدار ارسال رایگان */}
          <div className="flex items-center gap-3 border border-ink bg-paper-2 px-5 py-4 text-xs font-medium">
            <Truck className="h-5 w-5 shrink-0 text-clay" />
            {remaining > 0 ? (
              <span>
                با افزودن <strong className="text-clay">{toman(remaining)}</strong> کالای دیگر، هزینه ارسال این سفارش مهمان ما می‌شود!
              </span>
            ) : (
              <span className="font-bold text-sage-deep">این سفارش مشمول ارسال رایگان به سراسر کشور است.</span>
            )}
          </div>

          {cart.map((item) => (
            <div
              key={item.key}
              className="flex flex-col gap-5 border border-ink bg-paper p-5 sm:flex-row sm:items-center"
            >
              <Link
                href={`/product/${item.slug}`}
                className="h-32 w-32 shrink-0 overflow-hidden border border-ink bg-paper-2"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
              </Link>
              <div className="flex-1">
                <Link href={`/product/${item.slug}`} className="font-serif text-2xl font-bold hover:text-clay">
                  {item.name}
                </Link>
                {item.color && <p className="mt-1 text-xs text-ink-soft">رنگ / جنس: {item.color}</p>}
                <p className="mt-2 text-xs text-ink-soft">فی: {toman(item.price)}</p>
                <div className="mt-4 flex flex-wrap items-center gap-5">
                  <div className="flex items-center border border-ink bg-paper">
                    <button
                      onClick={() => updateQty(item.key, item.qty + 1)}
                      aria-label="افزایش"
                      className="flex h-9 w-9 items-center justify-center hover:bg-paper-2"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                    <span className="w-10 text-center text-sm font-bold">{faNum(item.qty)}</span>
                    <button
                      onClick={() => updateQty(item.key, item.qty - 1)}
                      aria-label="کاهش"
                      className="flex h-9 w-9 items-center justify-center hover:bg-paper-2"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.key)}
                    className="flex items-center gap-1 text-xs text-clay hover:underline"
                  >
                    <Trash2 className="h-4 w-4" />
                    حذف از سبد
                  </button>
                </div>
              </div>
              <div className="text-left sm:border-r sm:border-ink/15 sm:pr-5">
                <p className="text-lg font-extrabold text-clay">{priceFa(item.price * item.qty)}</p>
                <p className="text-xs text-ink-soft">تومان</p>
              </div>
            </div>
          ))}

          <Link
            href="/shop"
            className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-ink underline decoration-clay decoration-2 underline-offset-8 hover:text-clay"
          >
            ← بازگشت به فروشگاه و دیدن بقیه کالاها
          </Link>
        </div>

        {/* خلاصه سفارش */}
        <aside className="border border-ink bg-paper-2 p-6 hard-shadow-sm lg:sticky lg:top-36 lg:col-span-4">
          <h2 className="font-serif text-2xl font-bold">خلاصه سفارش</h2>

          <div className="mt-6">
            {couponCode ? (
              <div className="flex items-center justify-between border border-sage-deep bg-sage/20 px-3 py-2.5 text-xs font-bold text-sage-deep">
                <span>کد {couponCode} فعال است</span>
                <button onClick={removeCoupon} className="text-clay underline">
                  لغو کد
                </button>
              </div>
            ) : (
              <>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    doApply(code);
                  }}
                  className="flex gap-2"
                >
                  <input
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    dir="ltr"
                    placeholder="Coupon Code"
                    className="min-w-0 flex-1 border border-ink bg-paper px-3 py-2.5 text-xs outline-none"
                  />
                  <button
                    type="submit"
                    className="border border-ink bg-ink px-4 text-xs font-bold text-paper hover:bg-clay"
                  >
                    ثبت کد
                  </button>
                </form>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-ink-soft">
                  <span>کدهای امتحانی:</span>
                  <button
                    onClick={() => doApply("NOHAS10")}
                    dir="ltr"
                    className="border border-ink bg-paper px-2 py-1 font-bold text-clay hover:bg-clay hover:text-paper"
                  >
                    NOHAS10
                  </button>
                  <button
                    onClick={() => doApply("SOFREH15")}
                    dir="ltr"
                    className="border border-ink bg-paper px-2 py-1 font-bold text-clay hover:bg-clay hover:text-paper"
                  >
                    SOFREH15
                  </button>
                </div>
              </>
            )}
            {msg && (
              <p className={`mt-2 text-xs ${msg.ok ? "text-sage-deep" : "text-clay"}`}>{msg.text}</p>
            )}
          </div>

          <dl className="mt-6 space-y-3 border-t border-ink/20 pt-5 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-soft">جمع کالاها</dt>
              <dd>{priceFa(subtotal)} تومان</dd>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between font-bold text-sage-deep">
                <dt>تخفیف ({faNum(discountPercent)}٪)</dt>
                <dd>− {priceFa(discountAmount)} تومان</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-ink-soft">هزینه ارسال پایه</dt>
              <dd>{baseShipping === 0 ? "رایگان" : `${priceFa(baseShipping)} تومان`}</dd>
            </div>
          </dl>

          <div className="mt-5 flex items-baseline justify-between border-t border-ink pt-4">
            <span className="font-bold">مبلغ نهایی</span>
            <span className="font-serif text-2xl font-bold text-clay">
              {priceFa(total)} <span className="font-sans text-xs font-normal">تومان</span>
            </span>
          </div>

          <Link
            href="/checkout"
            className="mt-6 flex w-full items-center justify-center border border-ink bg-clay py-4 text-sm font-bold text-paper transition-colors hover:bg-ink"
          >
            ادامه جهت تسویه‌حساب (۳ مرحله)
          </Link>
          <p className="mt-3 text-center text-[11px] text-ink-soft">
            پرداخت کاملاً امن با پروتکل شاپرک • ۷ روز ضمانت بازگشت
          </p>
        </aside>
      </div>
    </div>
  );
}
