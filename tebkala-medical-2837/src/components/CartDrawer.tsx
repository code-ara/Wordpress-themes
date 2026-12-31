"use client";

import React from "react";
import Link from "next/link";
import { useCart } from "./CartContext";
import { formatToman, toPersianDigits } from "@/lib/format";
import {
  X,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  Truck,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";

const FREE_SHIPPING_THRESHOLD = 3000000;

export default function CartDrawer() {
  const {
    items,
    subtotal,
    savings,
    totalCount,
    drawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart();

  if (!drawerOpen) return null;

  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - subtotal
  );
  const progressPercent = Math.min(
    100,
    Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px] transition-opacity"
        onClick={closeDrawer}
      />

      {/* Drawer Panel (left side in RTL is end) */}
      <aside className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-r border-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-base">
                سبد خرید شما
              </h2>
              <p className="text-xs text-slate-500">
                {toPersianDigits(totalCount)} کالا انتخاب شده
              </p>
            </div>
          </div>
          <button
            onClick={closeDrawer}
            aria-label="بستن سبد خرید"
            className="w-9 h-9 rounded-xl hover:bg-slate-200/70 text-slate-500 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping progress bar */}
        <div className="px-5 py-3 bg-teal-50/70 border-b border-teal-100">
          <div className="flex items-center gap-2 text-xs font-medium text-teal-900 mb-2">
            <Truck className="w-4 h-4 text-teal-700 shrink-0" />
            {remainingForFreeShipping === 0 ? (
              <span>تبریک! ارسال سفارش شما کاملاً رایگان محاسبه می‌شود.</span>
            ) : (
              <span>
                با افزودن{" "}
                <strong className="font-bold">
                  {formatToman(remainingForFreeShipping)}
                </strong>{" "}
                دیگر، ارسال شما رایگان می‌شود!
              </span>
            )}
          </div>
          <div className="h-1.5 bg-teal-200/60 rounded-full overflow-hidden">
            <div
              className="h-full bg-teal-600 rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Items list */}
        <div className="flex-1 overflow-y-auto px-5 py-4 divide-y divide-slate-100">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-20 h-20 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-4">
                <ShoppingBag className="w-9 h-9" />
              </div>
              <h3 className="font-bold text-slate-800 mb-1.5">
                سبد خرید شما خالی است
              </h3>
              <p className="text-sm text-slate-500 max-w-xs mb-6">
                محصولات تخصصی پزشکی با ضمانت اصالت و مجوز وزارت بهداشت در
                فروشگاه منتظر شما هستند.
              </p>
              <Link
                href="/shop"
                onClick={closeDrawer}
                className="px-6 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition-colors"
              >
                مشاهده محصولات فروشگاه
              </Link>
            </div>
          ) : (
            items.map((item) => {
              const unitPrice = item.salePrice ?? item.price;
              return (
                <div key={item.id} className="py-4 flex gap-3.5 first:pt-0">
                  <Link
                    href={`/product/${item.slug}`}
                    onClick={closeDrawer}
                    className="w-20 h-20 rounded-xl border border-slate-100 bg-white p-1.5 shrink-0 flex items-center justify-center overflow-hidden"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-contain"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/product/${item.slug}`}
                      onClick={closeDrawer}
                      className="text-sm font-bold text-slate-800 hover:text-teal-700 line-clamp-2 leading-snug"
                    >
                      {item.title}
                    </Link>
                    <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="truncate">{item.warranty}</span>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      {/* Quantity Stepper */}
                      <div className="inline-flex items-center border border-slate-200 rounded-lg bg-slate-50">
                        <button
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity + 1)
                          }
                          disabled={item.quantity >= item.stock}
                          className="w-7 h-7 flex items-center justify-center text-slate-700 hover:text-teal-700 disabled:opacity-40 cursor-pointer"
                          aria-label="افزایش تعداد"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-7 text-center text-xs font-bold text-slate-900">
                          {toPersianDigits(item.quantity)}
                        </span>
                        <button
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity - 1)
                          }
                          className="w-7 h-7 flex items-center justify-center text-slate-700 hover:text-red-600 cursor-pointer"
                          aria-label="کاهش تعداد"
                        >
                          {item.quantity === 1 ? (
                            <Trash2 className="w-3.5 h-3.5" />
                          ) : (
                            <Minus className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>

                      {/* Price */}
                      <div className="text-left">
                        {item.salePrice && item.salePrice < item.price && (
                          <div className="text-[11px] text-slate-400 line-through">
                            {formatToman(item.price * item.quantity)}
                          </div>
                        )}
                        <div className="text-sm font-extrabold text-teal-800">
                          {formatToman(unitPrice * item.quantity)}
                        </div>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => removeItem(item.productId)}
                    className="self-start text-slate-400 hover:text-red-500 p-1 cursor-pointer"
                    aria-label="حذف کالا"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Summary */}
        {items.length > 0 && (
          <div className="p-5 border-t border-slate-200 bg-slate-50/90 space-y-3">
            {savings > 0 && (
              <div className="flex items-center justify-between text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/70 rounded-lg px-3 py-2">
                <span>سود شما از تخفیف ویژه:</span>
                <span className="font-bold">{formatToman(savings)}</span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-600">
                جمع کل سبد خرید:
              </span>
              <span className="text-lg font-extrabold text-slate-900">
                {formatToman(subtotal)}
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2 pt-1">
              <Link
                href="/checkout"
                onClick={closeDrawer}
                className="w-full py-3 px-4 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                <span>تکمیل سفارش و تسویه حساب</span>
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <button
                onClick={closeDrawer}
                className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 font-semibold text-xs transition-colors cursor-pointer"
              >
                ادامه خرید در فروشگاه
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
