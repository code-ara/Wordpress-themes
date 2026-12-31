"use client";

import Link from "next/link";
import { X, Trash2, Minus, Plus, ShoppingBag, ArrowLeft } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { toFa } from "@/lib/shop";

export default function CartDrawer() {
  const { items, total, isOpen, closeCart, setQty, remove, toast } = useCart();

  return (
    <>
      {toast && (
        <div className="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-stone-900 px-5 py-3 text-sm font-bold text-amber-50 shadow-2xl animate-[fadeUp_.3s_ease]">
          ✓ {toast}
        </div>
      )}

      <div className={`fixed inset-0 z-50 transition ${isOpen ? "pointer-events-auto" : "pointer-events-none"}`}>
        <div
          onClick={closeCart}
          className={`absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${isOpen ? "opacity-100" : "opacity-0"}`}
        />
        <aside
          className={`absolute top-0 left-0 flex h-full w-full max-w-md flex-col bg-[#fffdf8] shadow-2xl transition-transform duration-300 ${isOpen ? "translate-x-0" : "-translate-x-full"}`}
        >
          <div className="flex items-center justify-between border-b border-amber-900/10 px-5 py-4">
            <h2 className="flex items-center gap-2 text-lg font-black text-stone-900">
              <ShoppingBag className="h-5 w-5 text-amber-600" />
              سبد خرید شما
            </h2>
            <button onClick={closeCart} className="rounded-full p-2 hover:bg-amber-50" aria-label="بستن">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-4">
            {items.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <ShoppingBag className="mb-4 h-16 w-16 text-stone-200" />
                <p className="mb-1 font-bold text-stone-700">سبد خرید شما خالی است</p>
                <p className="mb-5 text-sm text-stone-400">هنوز محصولی انتخاب نکرده‌اید</p>
                <button onClick={closeCart} className="rounded-full bg-stone-900 px-6 py-2.5 text-sm font-bold text-amber-50">
                  شروع خرید
                </button>
              </div>
            ) : (
              <ul className="space-y-3">
                {items.map(({ product, quantity }) => (
                  <li key={product.id} className="flex gap-3 rounded-2xl border border-amber-900/10 bg-white p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={product.image} alt={product.name} className="h-20 w-20 shrink-0 rounded-xl object-cover" />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <Link href={`/product/${product.id}`} onClick={closeCart} className="line-clamp-1 text-sm font-extrabold text-stone-900">
                          {product.name}
                        </Link>
                        <button onClick={() => remove(product.id)} className="text-stone-400 hover:text-rose-600" aria-label="حذف">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="mt-1 text-[12px] text-stone-500">
                        {toFa(product.weight)} گرم · {toFa(product.karat)} عیار
                      </div>
                      <div className="mt-auto flex items-center justify-between">
                        <div className="flex items-center gap-2 rounded-full border border-stone-200 px-1 py-0.5">
                          <button onClick={() => setQty(product.id, quantity + 1)} className="rounded-full p-1 hover:bg-amber-50" aria-label="افزایش">
                            <Plus className="h-4 w-4" />
                          </button>
                          <span className="min-w-5 text-center text-sm font-black">{toFa(quantity)}</span>
                          <button onClick={() => setQty(product.id, quantity - 1)} className="rounded-full p-1 hover:bg-amber-50" aria-label="کاهش">
                            <Minus className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="text-sm font-black text-stone-900">
                          {toFa(product.price * quantity)} <span className="text-[11px] font-bold text-amber-700">تومان</span>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {items.length > 0 && (
            <div className="border-t border-amber-900/10 bg-white px-5 py-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-bold text-stone-600">جمع کل</span>
                <span className="text-xl font-black text-stone-900">
                  {toFa(total)} <span className="text-sm text-amber-700">تومان</span>
                </span>
              </div>
              <Link
                href="/checkout"
                onClick={closeCart}
                className="flex items-center justify-center gap-2 rounded-full bg-gradient-to-l from-amber-500 to-amber-600 py-3.5 font-black text-white shadow-lg shadow-amber-500/30 transition hover:brightness-110"
              >
                ادامه و تسویه حساب
                <ArrowLeft className="h-5 w-5" />
              </Link>
              <Link href="/cart" onClick={closeCart} className="mt-2 block text-center text-[13px] font-bold text-stone-500 hover:text-amber-700">
                مشاهده سبد خرید کامل
              </Link>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
