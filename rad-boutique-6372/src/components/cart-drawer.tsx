"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { refreshCart } from "@/app/actions";
import { BagIcon, CloseIcon, TrashIcon } from "@/components/icons";
import { QtyStepper } from "@/components/qty-stepper";
import { useOverlay } from "@/components/use-overlay";
import { cart, useCart } from "@/lib/cart";
import { formatPrice, toFa } from "@/lib/format";
import { sized } from "@/lib/images";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/shop-config";

const closeCart = () => cart.close();

export function FreeShippingMeter({ amount }: { amount: number }) {
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - amount);
  const pct = Math.min(100, Math.round((amount / FREE_SHIPPING_THRESHOLD) * 100));
  return (
    <div>
      <p className="text-[13px] text-graphite">
        {remaining > 0 ? (
          <>
            تا ارسال رایگان با پست پیشتاز <strong className="font-semibold text-ink">{formatPrice(remaining)}</strong>{" "}
            مانده است.
          </>
        ) : (
          <strong className="font-semibold text-pine">ارسال این سفارش با پست پیشتاز رایگان است.</strong>
        )}
      </p>
      <div
        className="mt-2 h-2.5 overflow-hidden rounded-full bg-line"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-label="پیشرفت تا ارسال رایگان"
      >
        <div className="tape h-full transition-[width] duration-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function CartDrawer() {
  const { items, open, subtotal, count, notice } = useCart();
  const panelRef = useRef<HTMLElement>(null);
  useOverlay(open, closeCart, panelRef);

  // Reconcile the stored cart with live prices and stock once per page load.
  useEffect(() => {
    const ids = cart.getItems().map((i) => i.productId);
    if (ids.length === 0) return;
    let cancelled = false;
    refreshCart(ids)
      .then((fresh) => {
        if (!cancelled) cart.sync(fresh);
      })
      .catch(() => {
        /* offline: keep the stored snapshot, checkout re-validates anyway */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <div
        onClick={closeCart}
        aria-hidden="true"
        className={`fixed inset-0 z-50 bg-ink/50 transition-opacity duration-300 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <aside
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="سبد خرید"
        inert={!open}
        className={`fixed inset-y-0 left-0 z-50 flex w-full max-w-[420px] flex-col bg-chalk shadow-2xl transition-transform duration-300 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-5">
          <h2 className="display text-[26px]">
            سبد خرید
            {count > 0 && <span className="ms-2 font-sans text-sm font-normal text-muted">{toFa(count)} کالا</span>}
          </h2>
          <button
            type="button"
            onClick={closeCart}
            aria-label="بستن سبد خرید"
            className="-me-2 grid h-11 w-11 cursor-pointer place-items-center rounded-[3px] transition-colors hover:bg-ink/5"
          >
            <CloseIcon className="h-6 w-6" />
          </button>
        </div>

        {notice && (
          <div className="flex items-start gap-3 border-b border-wine/20 bg-wine/5 px-5 py-3 text-[13px] text-wine">
            <p className="flex-1">{notice}</p>
            <button type="button" onClick={() => cart.dismissNotice()} className="cursor-pointer font-semibold underline">
              باشه
            </button>
          </div>
        )}

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-cloth text-muted">
              <BagIcon className="h-7 w-7" />
            </span>
            <p className="display mt-5 text-2xl">سبد خرید شما خالی است</p>
            <p className="mt-2 text-sm text-muted">هر کالایی که انتخاب کنید اینجا می‌ماند تا خریدتان را کامل کنید.</p>
            <Link href="/shop" onClick={closeCart} className="btn btn-ink mt-6">
              رفتن به فروشگاه
            </Link>
          </div>
        ) : (
          <>
            <div className="shrink-0 border-b border-line px-5 py-4">
              <FreeShippingMeter amount={subtotal} />
            </div>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
              {items.map((item) => (
                <li key={item.key} className="flex gap-4 py-4">
                  <Link
                    href={`/product/${item.slug}`}
                    onClick={closeCart}
                    className="block h-[104px] w-[78px] shrink-0 overflow-hidden bg-line/60"
                  >
                    {item.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={sized(item.image, 160, 214)} alt="" className="h-full w-full object-cover" />
                    )}
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/product/${item.slug}`}
                        onClick={closeCart}
                        className="text-[14.5px] leading-6 font-medium hover:underline"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => cart.remove(item.key)}
                        aria-label={`حذف ${item.name} از سبد`}
                        className="-me-2 -mt-1.5 grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-[3px] text-muted transition-colors hover:bg-wine/10 hover:text-wine"
                      >
                        <TrashIcon className="h-[18px] w-[18px]" />
                      </button>
                    </div>
                    <p className="mt-0.5 text-[13px] text-muted">
                      {[item.size && `سایز ${toFa(item.size)}`, item.color].filter(Boolean).join(" · ")}
                    </p>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <QtyStepper
                        compact
                        value={item.qty}
                        max={item.maxQty}
                        onChange={(n) => cart.setQty(item.key, n)}
                        label={`تعداد ${item.name}`}
                      />
                      <span className="text-[14.5px] font-semibold">{formatPrice(item.price * item.qty)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="shrink-0 border-t border-line bg-white px-5 pt-4 pb-5">
              <div className="flex items-baseline justify-between">
                <span className="text-sm text-graphite">جمع کالاها</span>
                <span className="text-lg font-bold">{formatPrice(subtotal)}</span>
              </div>
              <p className="mt-1 text-[13px] text-muted">هزینهٔ ارسال و کد تخفیف در مرحلهٔ بعد حساب می‌شود.</p>
              <div className="mt-4 grid gap-2.5">
                <Link href="/checkout" onClick={closeCart} className="btn btn-tape w-full">
                  ادامه و ثبت سفارش
                </Link>
                <Link href="/cart" onClick={closeCart} className="btn btn-outline w-full">
                  دیدن سبد خرید
                </Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
