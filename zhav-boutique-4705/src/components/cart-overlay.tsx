"use client";

import Link from "next/link";
import { useEffect } from "react";
import { IconBag, IconCheck, IconHeart, IconTrash, IconX } from "@/components/icons";
import { QtyStepper } from "@/components/qty-stepper";
import { useCart } from "@/lib/cart";
import { faNum, FREE_SHIPPING_THRESHOLD, toman } from "@/lib/utils";

export function CartDrawer() {
  const { items, subtotal, count, drawerOpen, setDrawerOpen, setQty, remove } = useCart();

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [drawerOpen, setDrawerOpen]);

  const remaining = FREE_SHIPPING_THRESHOLD - subtotal;
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <div className={`fixed inset-0 z-50 ${drawerOpen ? "" : "pointer-events-none"}`} aria-hidden={!drawerOpen}>
      <div
        onClick={() => setDrawerOpen(false)}
        className={`absolute inset-0 bg-ink-950/40 backdrop-blur-sm transition-opacity duration-300 ${
          drawerOpen ? "opacity-100" : "opacity-0"
        }`}
      />
      <aside
        className={`absolute inset-y-0 end-0 flex w-full max-w-md flex-col bg-cream-50 shadow-2xl transition-transform duration-300 ${
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        role="dialog"
        aria-label="سبد خرید"
      >
        <div className="flex items-center justify-between border-b border-cream-200 p-5">
          <h2 className="text-lg font-extrabold">
            سبد خرید <span className="text-sm font-medium text-ink-400">({faNum(count)} کالا)</span>
          </h2>
          <button
            type="button"
            aria-label="بستن سبد"
            onClick={() => setDrawerOpen(false)}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-cream-100 text-ink-700 transition-colors hover:bg-cream-200"
          >
            <IconX className="h-4.5 w-4.5" />
          </button>
        </div>

        {items.length > 0 && (
          <div className="border-b border-cream-200 bg-white px-5 py-3">
            {remaining > 0 ? (
              <p className="text-xs text-ink-500">
                <span className="font-bold text-blush-600">{toman(remaining)} تومان</span> تا ارسال
                رایگان مانده!
              </p>
            ) : (
              <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-600">
                <IconCheck className="h-4 w-4" />
                ارسال سفارش شما رایگان است
              </p>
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
        )}

        <div className="flex-1 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-cream-100 text-ink-400">
                <IconBag className="h-9 w-9" />
              </span>
              <p className="font-bold text-ink-700">سبد خرید شما خالی است</p>
              <p className="text-sm text-ink-400">هنوز چیزی انتخاب نکرده‌اید؛ کالکشن جدید را ببینید.</p>
              <Link href="/shop" onClick={() => setDrawerOpen(false)} className="btn-dark">
                شروع خرید
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li key={item.id} className="card flex gap-3 p-3">
                  <Link href={`/product/${item.slug}`} onClick={() => setDrawerOpen(false)}>
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-24 w-20 shrink-0 rounded-lg object-cover"
                    />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/product/${item.slug}`}
                        onClick={() => setDrawerOpen(false)}
                        className="line-clamp-1 text-sm font-bold hover:text-blush-600"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        aria-label={`حذف ${item.name}`}
                        onClick={() => remove(item.id)}
                        className="cursor-pointer text-ink-400 transition-colors hover:text-blush-600"
                      >
                        <IconTrash className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-1 text-xs text-ink-400">
                      {toman(item.price)} تومان × {faNum(item.qty)}
                    </p>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <QtyStepper
                        small
                        value={item.qty}
                        max={Math.max(1, item.stock)}
                        onChange={(v) => setQty(item.id, v)}
                      />
                      <span className="text-sm font-extrabold">
                        {toman(item.price * item.qty)}
                        <span className="ms-1 text-[10px] font-medium text-ink-400">تومان</span>
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="space-y-3 border-t border-cream-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-ink-500">جمع کالاها</span>
              <span className="text-lg font-extrabold">
                {toman(subtotal)} <span className="text-xs font-medium text-ink-400">تومان</span>
              </span>
            </div>
            <Link
              href="/checkout"
              onClick={() => setDrawerOpen(false)}
              className="btn-rose w-full"
            >
              ادامه و تسویه‌حساب
            </Link>
            <Link
              href="/cart"
              onClick={() => setDrawerOpen(false)}
              className="btn-outline w-full"
            >
              مشاهده سبد خرید
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}

export function Toasts() {
  const { toasts, setDrawerOpen } = useCart();
  return (
    <div className="pointer-events-none fixed bottom-5 start-5 z-[70] flex w-[calc(100%-2.5rem)] max-w-sm flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto flex animate-toast-in items-center gap-3 rounded-2xl bg-ink-900 px-4 py-3 text-cream-50 shadow-2xl shadow-ink-950/30"
        >
          <span
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
              t.kind === "heart" ? "bg-blush-600/30 text-blush-200" : "bg-gold-500/20 text-gold-400"
            }`}
          >
            {t.kind === "heart" ? <IconHeart className="h-4 w-4" filled /> : <IconCheck className="h-4 w-4" />}
          </span>
          <p className="flex-1 text-xs font-medium leading-5">{t.message}</p>
          {t.kind === "cart" && (
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="shrink-0 cursor-pointer text-xs font-bold text-gold-400 underline underline-offset-4 hover:text-gold-500"
            >
              مشاهده سبد
            </button>
          )}
        </div>
      ))}
    </div>
  );
}