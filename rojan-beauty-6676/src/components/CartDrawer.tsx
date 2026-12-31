"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useCart } from "@/components/CartContext";
import { CartIcon, CloseIcon, MinusIcon, PlusIcon, TagIcon, TrashIcon, TruckIcon } from "@/components/Icons";
import { FREE_SHIPPING_THRESHOLD, formatPrice } from "@/lib/utils";

export function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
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

  useEffect(() => {
    if (!isOpen) setCode("");
  }, [isOpen]);

  if (!isOpen) return null;

  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - (subtotal - discount));
  const progress = Math.min(
    100,
    Math.round(((subtotal - discount) / FREE_SHIPPING_THRESHOLD) * 100),
  );

  const submitCoupon = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    const result = await applyCoupon(code);
    setBusy(false);
    toast(result.message, result.ok ? "success" : "error");
    if (result.ok) setCode("");
  };

  return (
    <div className="fixed inset-0 z-[80]">
      <div className="absolute inset-0 bg-plum-950/45 backdrop-blur-[2px]" onClick={closeCart} />

      <aside className="absolute inset-y-0 left-0 flex w-full max-w-[26rem] flex-col bg-cream-50 shadow-lift animate-fade-in">
        <header className="flex items-center justify-between border-b border-plum-100 bg-white px-5 py-4">
          <div className="flex items-center gap-2">
            <CartIcon className="size-5 text-brand-600" />
            <h2 className="text-base font-extrabold text-plum-950">سبد خرید</h2>
            <span className="chip bg-brand-50 text-brand-700">
              {count.toLocaleString("fa-IR")} کالا
            </span>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="بستن سبد"
            className="btn size-9 border border-plum-200 text-plum-600 hover:text-brand-600"
          >
            <CloseIcon className="size-4.5" />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <span className="grid size-20 place-items-center rounded-full bg-brand-50 text-brand-400">
              <CartIcon className="size-9" />
            </span>
            <div>
              <p className="text-base font-bold text-plum-900">سبد خرید شما خالی است</p>
              <p className="mt-1 text-[13px] leading-6 text-plum-500">
                از میان بیش از ۲۰۰ محصول اصل و با گارانتی، انتخاب کنید.
              </p>
            </div>
            <Link href="/shop" onClick={closeCart} className="btn btn-primary h-11 px-6 text-sm">
              شروع خرید
            </Link>
          </div>
        ) : (
          <>
            <div className="border-b border-plum-100 bg-white px-5 py-3">
              <div className="flex items-center gap-2 text-[12px] font-semibold text-plum-700">
                <TruckIcon className="size-4 text-brand-600" />
                {remainingForFreeShipping > 0 ? (
                  <span>
                    {formatPrice(remainingForFreeShipping)} تومان دیگر تا{" "}
                    <span className="text-brand-700">ارسال رایگان</span>
                  </span>
                ) : (
                  <span className="text-emerald-600">تبریک! ارسال سفارش شما رایگان است</span>
                )}
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-plum-100">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-brand-500 to-gold-400 transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {items.map((item) => (
                <article key={item.key} className="card flex gap-3 p-3">
                  <Link href={`/product/${item.slug}`} onClick={closeCart} className="shrink-0">
                    <Image
                      src={item.image}
                      alt={item.name}
                      width={160}
                      height={160}
                      className="size-20 rounded-xl object-cover"
                    />
                  </Link>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-plum-400">{item.brand}</p>
                        <Link
                          href={`/product/${item.slug}`}
                          onClick={closeCart}
                          className="block truncate text-[13px] font-bold text-plum-900 hover:text-brand-700"
                        >
                          {item.name}
                        </Link>
                        {item.shade && (
                          <p className="mt-0.5 text-[11px] text-plum-500">رنگ: {item.shade}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        aria-label="حذف"
                        className="text-plum-300 transition hover:text-rose-500"
                      >
                        <TrashIcon className="size-4.5" />
                      </button>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="flex items-center gap-1 rounded-full border border-plum-200 bg-white p-0.5">
                        <button
                          type="button"
                          onClick={() => setQty(item.key, item.qty + 1)}
                          className="btn size-7 text-plum-600 hover:text-brand-600"
                          aria-label="افزایش"
                        >
                          <PlusIcon className="size-3.5" />
                        </button>
                        <span className="min-w-6 text-center text-[13px] font-bold text-plum-900">
                          {item.qty.toLocaleString("fa-IR")}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            item.qty > 1 ? setQty(item.key, item.qty - 1) : removeItem(item.key)
                          }
                          className="btn size-7 text-plum-600 hover:text-rose-500"
                          aria-label="کاهش"
                        >
                          <MinusIcon className="size-3.5" />
                        </button>
                      </div>
                      <p className="text-[13px] font-extrabold text-plum-950">
                        {formatPrice(item.price * item.qty)}
                        <span className="ms-1 text-[10px] font-semibold text-plum-400">تومان</span>
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <footer className="space-y-3 border-t border-plum-100 bg-white p-4">
              {coupon ? (
                <div className="flex items-center justify-between rounded-2xl bg-emerald-50 px-3 py-2 text-[12px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                  <span className="flex items-center gap-1.5">
                    <TagIcon className="size-4" />
                    کد {coupon.code} اعمال شد ({coupon.percent.toLocaleString("fa-IR")}٪)
                  </span>
                  <button type="button" onClick={removeCoupon} className="text-emerald-600 underline">
                    حذف
                  </button>
                </div>
              ) : (
                <form onSubmit={submitCoupon} className="flex gap-2">
                  <input
                    value={code}
                    onChange={(event) => setCode(event.target.value)}
                    placeholder="کد تخفیف"
                    className="field h-10 rounded-full text-[12.5px]"
                  />
                  <button type="submit" disabled={busy} className="btn btn-ghost h-10 px-4 text-[12.5px]">
                    {busy ? "…" : "اعمال"}
                  </button>
                </form>
              )}

              <dl className="space-y-1.5 text-[13px]">
                <div className="flex justify-between text-plum-600">
                  <dt>جمع کالاها</dt>
                  <dd className="font-semibold text-plum-800">{formatPrice(subtotal)} تومان</dd>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <dt>تخفیف</dt>
                    <dd className="font-semibold">−{formatPrice(discount)} تومان</dd>
                  </div>
                )}
                <div className="flex justify-between text-plum-600">
                  <dt>هزینه ارسال</dt>
                  <dd className="font-semibold text-plum-800">
                    {shipping === 0 ? "رایگان" : `${formatPrice(shipping)} تومان`}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between border-t border-dashed border-plum-200 pt-2">
                  <dt className="text-sm font-extrabold text-plum-950">مبلغ قابل پرداخت</dt>
                  <dd className="text-base font-extrabold text-brand-700">
                    {formatPrice(total)} <span className="text-[11px]">تومان</span>
                  </dd>
                </div>
              </dl>

              <div className="grid gap-2">
                <Link
                  href="/checkout"
                  onClick={closeCart}
                  className="btn btn-primary h-12 text-sm"
                >
                  ادامه فرآیند خرید
                </Link>
                <Link
                  href="/cart"
                  onClick={closeCart}
                  className="btn btn-ghost h-11 text-[13px]"
                >
                  مشاهده سبد خرید
                </Link>
              </div>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
