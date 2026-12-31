"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { validateCoupon } from "@/app/actions";
import { FreeShippingMeter } from "@/components/cart-drawer";
import { BagIcon, TrashIcon } from "@/components/icons";
import { QtyStepper } from "@/components/qty-stepper";
import { cart, useCart, useHydrated } from "@/lib/cart";
import { formatPrice, toFa } from "@/lib/format";
import { sized } from "@/lib/images";

export function CouponForm() {
  const { coupon, subtotal } = useCart();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function apply() {
    if (pending || !code.trim()) return;
    setError(null);
    startTransition(async () => {
      try {
        const res = await validateCoupon(code, subtotal);
        if (res.ok) {
          cart.setCoupon({ code: res.code, percent: res.percent });
          setCode("");
        } else {
          setError(res.error);
        }
      } catch {
        setError("بررسی کد انجام نشد. دوباره تلاش کنید.");
      }
    });
  }

  if (coupon) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-[3px] border border-pine/30 bg-pine/5 px-3.5 py-3 text-sm">
        <span>
          کد <strong dir="ltr">{coupon.code}</strong> اعمال شد ({toFa(coupon.percent)}٪ تخفیف)
        </span>
        <button
          type="button"
          onClick={() => cart.setCoupon(null)}
          className="cursor-pointer font-medium text-wine underline underline-offset-4"
        >
          حذف
        </button>
      </div>
    );
  }

  // Not a <form>: this block is also rendered inside the checkout form.
  return (
    <div role="group" aria-labelledby="coupon-label">
      <label id="coupon-label" htmlFor="coupon-code" className="field-label">
        کد تخفیف
      </label>
      <div className="flex gap-2">
        <input
          id="coupon-code"
          dir="ltr"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              apply();
            }
          }}
          autoCapitalize="characters"
          autoComplete="off"
          placeholder="RAD10"
          aria-describedby="coupon-error"
          className="field text-left uppercase placeholder:normal-case"
        />
        <button type="button" onClick={apply} disabled={pending || !code.trim()} className="btn btn-outline shrink-0 px-5">
          {pending ? "بررسی…" : "اعمال"}
        </button>
      </div>
      <p id="coupon-error" role="alert" className="field-error min-h-5">
        {error}
      </p>
    </div>
  );
}

export function CartView() {
  const hydrated = useHydrated();
  const { items, subtotal, discount, coupon, count, notice } = useCart();

  if (!hydrated) {
    return (
      <div className="mt-8 grid gap-10 lg:grid-cols-12" aria-busy="true" aria-label="در حال بارگذاری سبد خرید">
        <div className="space-y-4 lg:col-span-8">
          {[0, 1].map((i) => (
            <div key={i} className="skeleton h-36" />
          ))}
        </div>
        <div className="skeleton h-72 lg:col-span-4" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mt-8 border border-dashed border-ink/20 px-6 py-16 text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-white text-muted">
          <BagIcon className="h-7 w-7" />
        </span>
        <p className="display mt-5 text-3xl">سبد خرید شما خالی است</p>
        {notice ? (
          <p className="mx-auto mt-3 max-w-md text-[15px] text-wine">{notice}</p>
        ) : (
          <p className="mx-auto mt-3 max-w-md text-[15px] text-muted">
            از فروشگاه چیزی انتخاب کنید؛ تا وقتی خریدتان را کامل کنید همین‌جا می‌ماند.
          </p>
        )}
        <Link href="/shop" className="btn btn-ink mt-7">
          رفتن به فروشگاه
        </Link>
      </div>
    );
  }

  const payable = subtotal - discount;

  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-8">
        {notice && (
          <div className="mb-5 flex items-start gap-3 border border-wine/25 bg-wine/5 px-4 py-3 text-sm text-wine">
            <p className="flex-1">{notice}</p>
            <button type="button" onClick={() => cart.dismissNotice()} className="cursor-pointer font-semibold underline">
              باشه
            </button>
          </div>
        )}
        <ul className="divide-y divide-line border-y border-line">
          {items.map((item) => (
            <li key={item.key} className="flex gap-4 py-5 sm:gap-6">
              <Link
                href={`/product/${item.slug}`}
                className="block h-[132px] w-[99px] shrink-0 overflow-hidden bg-line/60 sm:h-[160px] sm:w-[120px]"
              >
                {item.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={sized(item.image, 240, 320)} alt="" className="h-full w-full object-cover" />
                )}
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link href={`/product/${item.slug}`} className="text-base font-medium hover:underline">
                      {item.name}
                    </Link>
                    <p className="mt-1 text-sm text-muted">
                      {[item.size && `سایز ${toFa(item.size)}`, item.color].filter(Boolean).join(" · ") || "تک‌سایز"}
                    </p>
                    <p className="mt-1 text-sm text-graphite">{formatPrice(item.price)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => cart.remove(item.key)}
                    aria-label={`حذف ${item.name} از سبد`}
                    className="-me-2 -mt-1 grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-[3px] text-muted transition-colors hover:bg-wine/10 hover:text-wine"
                  >
                    <TrashIcon />
                  </button>
                </div>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                  <QtyStepper
                    compact
                    value={item.qty}
                    max={item.maxQty}
                    onChange={(n) => cart.setQty(item.key, n)}
                    label={`تعداد ${item.name}`}
                  />
                  <span className="text-base font-bold">{formatPrice(item.price * item.qty)}</span>
                </div>
                {item.qty >= item.maxQty && item.maxQty < 10 && (
                  <p className="mt-2 text-[13px] text-wine">بیشتر از {toFa(item.maxQty)} عدد در انبار نیست.</p>
                )}
              </div>
            </li>
          ))}
        </ul>
        <Link
          href="/shop"
          className="mt-5 inline-block text-sm font-medium underline underline-offset-4 hover:text-tape-deep"
        >
          ادامهٔ خرید
        </Link>
      </div>

      <aside className="lg:col-span-4" aria-label="خلاصهٔ سبد">
        <div className="border border-line bg-white p-5 sm:p-6 lg:sticky lg:top-28">
          <h2 className="display text-[28px]">خلاصهٔ سبد</h2>
          <div className="mt-4">
            <FreeShippingMeter amount={payable} />
          </div>
          <div className="mt-5">
            <CouponForm />
          </div>
          <dl className="mt-3 space-y-2.5 border-t border-line pt-4 text-[15px]">
            <div className="flex justify-between">
              <dt className="text-graphite">جمع کالاها ({toFa(count)})</dt>
              <dd className="font-medium">{formatPrice(subtotal)}</dd>
            </div>
            {coupon && discount > 0 && (
              <div className="flex justify-between text-pine">
                <dt>تخفیف {toFa(coupon.percent)}٪</dt>
                <dd className="font-medium">{formatPrice(discount)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-graphite">هزینهٔ ارسال</dt>
              <dd className="text-muted">در مرحلهٔ بعد</dd>
            </div>
            <div className="flex items-baseline justify-between border-t border-line pt-3.5">
              <dt className="font-semibold">مبلغ تا اینجا</dt>
              <dd className="text-xl font-bold">{formatPrice(payable)}</dd>
            </div>
          </dl>
          <Link href="/checkout" className="btn btn-tape mt-5 w-full">
            ادامه و ثبت سفارش
          </Link>
        </div>
      </aside>
    </div>
  );
}
