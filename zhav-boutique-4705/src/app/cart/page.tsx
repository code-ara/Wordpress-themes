"use client";

import Link from "next/link";
import { IconArrowLeft, IconBag, IconLoader, IconShield, IconTrash, IconTruck } from "@/components/icons";
import { QtyStepper } from "@/components/qty-stepper";
import { useCart } from "@/lib/cart";
import { faNum, FREE_SHIPPING_THRESHOLD, shippingFor, toman } from "@/lib/utils";

export default function CartPage() {
  const { items, subtotal, hydrated, setQty, remove } = useCart();
  const shipping = shippingFor(subtotal);
  const total = subtotal + shipping;
  const remaining = FREE_SHIPPING_THRESHOLD - subtotal;
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  if (!hydrated) {
    return (
      <div className="container-shop flex items-center justify-center gap-3 py-32 text-ink-400">
        <IconLoader className="h-5 w-5 animate-spin" />
        در حال بارگذاری سبد خرید…
      </div>
    );
  }

  return (
    <div className="container-shop py-10">
      <nav className="flex items-center gap-2 text-xs text-ink-400" aria-label="مسیر صفحه">
        <Link href="/" className="transition-colors hover:text-blush-600">خانه</Link>
        <span>/</span>
        <span className="font-bold text-ink-700">سبد خرید</span>
      </nav>
      <h1 className="mt-4 text-3xl font-black tracking-tight">
        سبد خرید{" "}
        {items.length > 0 && (
          <span className="text-base font-medium text-ink-400">
            ({faNum(items.reduce((s, i) => s + i.qty, 0))} کالا)
          </span>
        )}
      </h1>

      {items.length === 0 ? (
        <div className="card mx-auto mt-8 flex max-w-xl flex-col items-center gap-4 p-16 text-center">
          <span className="flex h-24 w-24 items-center justify-center rounded-full bg-cream-100 text-ink-400">
            <IconBag className="h-11 w-11" />
          </span>
          <h2 className="text-xl font-extrabold">سبد خرید شما خالی است</h2>
          <p className="max-w-xs text-sm leading-6 text-ink-500">
            هنوز چیزی انتخاب نکرده‌اید. کالکشن بهار ۱۴۰۵ منتظر شماست!
          </p>
          <Link href="/shop" className="btn-rose mt-2">
            شروع خرید
            <IconArrowLeft className="h-4.5 w-4.5" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
          <div className="space-y-4">
            {items.map((item) => (
              <div key={item.id} className="card flex gap-4 p-4 sm:p-5">
                <Link href={`/product/${item.slug}`} className="shrink-0">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-32 w-26 rounded-xl object-cover sm:h-36 sm:w-30"
                  />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <Link
                      href={`/product/${item.slug}`}
                      className="font-extrabold transition-colors hover:text-blush-600"
                    >
                      {item.name}
                    </Link>
                    <button
                      type="button"
                      aria-label={`حذف ${item.name}`}
                      onClick={() => remove(item.id)}
                      className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink-400 transition-colors hover:bg-blush-50 hover:text-blush-600"
                    >
                      <IconTrash className="h-4.5 w-4.5" />
                    </button>
                  </div>
                  <p className="mt-1 text-sm text-ink-400">
                    قیمت واحد: <span className="font-bold text-ink-700">{toman(item.price)}</span> تومان
                  </p>
                  {item.stock <= 5 && (
                    <p className="mt-1 text-xs font-bold text-amber-600">
                      فقط {faNum(item.stock)} عدد در انبار مانده
                    </p>
                  )}
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                    <QtyStepper
                      value={item.qty}
                      max={Math.max(1, item.stock)}
                      onChange={(v) => setQty(item.id, v)}
                    />
                    <p className="text-lg font-black">
                      {toman(item.price * item.qty)}
                      <span className="ms-1 text-xs font-medium text-ink-400">تومان</span>
                    </p>
                  </div>
                </div>
              </div>
            ))}
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 text-sm font-bold text-ink-500 transition-colors hover:text-blush-600"
            >
              <IconArrowLeft className="h-4 w-4 rotate-180" />
              ادامه خرید
            </Link>
          </div>

          <aside className="card sticky top-28 p-6">
            <h2 className="text-lg font-extrabold">جمع‌بندی سفارش</h2>

            <div className="mt-4 rounded-xl bg-cream-100 p-3.5">
              {remaining > 0 ? (
                <p className="text-xs leading-5 text-ink-500">
                  <IconTruck className="me-1 inline h-4 w-4 text-blush-500" />
                  <span className="font-bold text-blush-600">{toman(remaining)} تومان</span> دیگر خرید
                  کنید تا ارسال رایگان شود!
                </p>
              ) : (
                <p className="text-xs font-bold text-emerald-600">🎉 ارسال سفارش شما رایگان است</p>
              )}
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-cream-200">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    remaining > 0 ? "bg-blush-500" : "bg-emerald-500"
                  }`}
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <div className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between text-ink-500">
                <span>جمع کالاها</span>
                <span className="font-bold text-ink-900">{toman(subtotal)} تومان</span>
              </div>
              <div className="flex justify-between text-ink-500">
                <span>هزینه ارسال</span>
                {shipping === 0 ? (
                  <span className="font-bold text-emerald-600">رایگان</span>
                ) : (
                  <span className="font-bold text-ink-900">{toman(shipping)} تومان</span>
                )}
              </div>
              <div className="flex justify-between border-t border-cream-200 pt-3 text-base">
                <span className="font-extrabold">مبلغ نهایی</span>
                <span className="font-black text-blush-600">{toman(total)} تومان</span>
              </div>
            </div>

            <Link href="/checkout" className="btn-rose mt-6 w-full py-3.5">
              ادامه و تسویه‌حساب
              <IconArrowLeft className="h-4.5 w-4.5" />
            </Link>
            <p className="mt-4 flex items-start gap-2 text-[11px] leading-5 text-ink-400">
              <IconShield className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" />
              پرداخت امن بانکی، ۷ روز ضمانت بازگشت و پشتیبانی شنبه تا پنجشنبه.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}