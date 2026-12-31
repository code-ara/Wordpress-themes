"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { Minus, Plus, ShoppingBag, Trash2, Truck, X } from "lucide-react";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/constants";
import { asset, formatNumber, formatPrice, toFaDigits } from "@/lib/format";
import { useStore } from "./store-context";

export function MiniCart() {
  const { items, subtotal, count, miniCartOpen, setMiniCartOpen, removeItem, updateQuantity } = useStore();
  const pathname = usePathname();

  useEffect(() => {
    setMiniCartOpen(false);
  }, [pathname, setMiniCartOpen]);

  useEffect(() => {
    document.body.style.overflow = miniCartOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [miniCartOpen]);

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <div
      className={`fixed inset-0 z-[80] ${miniCartOpen ? "" : "pointer-events-none"}`}
      aria-hidden={!miniCartOpen}
      inert={!miniCartOpen}
    >
      <div
        onClick={() => setMiniCartOpen(false)}
        className={`absolute inset-0 bg-black/50 transition-opacity duration-300 ${miniCartOpen ? "opacity-100" : "opacity-0"}`}
      />
      <aside
        className={`absolute inset-y-0 left-0 flex w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 ${
          miniCartOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <ShoppingBag size={20} />
            سبد خرید
            <span className="text-sm font-normal text-stone-500">({toFaDigits(count)} کالا)</span>
          </h2>
          <button onClick={() => setMiniCartOpen(false)} aria-label="بستن" className="rounded-md p-1.5 hover:bg-stone-100">
            <X size={20} />
          </button>
        </div>

        {items.length > 0 && (
          <div className="border-b border-stone-100 bg-cream px-5 py-3 text-[13px]">
            <p className="flex items-center gap-2">
              <Truck size={16} className="text-brand-600" />
              {remaining > 0 ? (
                <>
                  تنها <b className="text-brand-700">{formatPrice(remaining)}</b> تا ارسال رایگان!
                </>
              ) : (
                <b className="text-green-700">تبریک! ارسال پستی سفارش شما رایگان است.</b>
              )}
            </p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-stone-200">
              <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-cream">
                <ShoppingBag size={34} className="text-brand-500" />
              </div>
              <p className="text-stone-600">هیچ محصولی در سبد خرید وجود ندارد.</p>
              <Link href="/shop" onClick={() => setMiniCartOpen(false)} className="btn btn-dark">
                بازگشت به فروشگاه
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-stone-100">
              {items.map((item) => (
                <li key={item.key} className="flex gap-4 p-5">
                  <Link href={`/product/${item.slug}`} className="shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={asset(item.image)} alt={item.name} className="h-24 w-[72px] rounded-md object-cover" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <Link href={`/product/${item.slug}`} className="text-sm font-semibold leading-6 hover:text-brand-600">
                        {item.name}
                      </Link>
                      <button
                        onClick={() => removeItem(item.key)}
                        className="shrink-0 rounded p-1 text-stone-400 transition hover:bg-red-50 hover:text-red-600"
                        aria-label="حذف"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                    <p className="mt-1 text-xs text-stone-500">
                      {[item.size && `سایز: ${toFaDigits(item.size)}`, item.color && `رنگ: ${item.color}`]
                        .filter(Boolean)
                        .join(" | ")}
                    </p>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center rounded-md border border-stone-200">
                        <button
                          onClick={() => updateQuantity(item.key, item.quantity + 1)}
                          className="p-1.5 hover:bg-stone-100"
                          aria-label="افزایش"
                        >
                          <Plus size={14} />
                        </button>
                        <span className="w-8 text-center text-sm">{toFaDigits(item.quantity)}</span>
                        <button
                          onClick={() => (item.quantity > 1 ? updateQuantity(item.key, item.quantity - 1) : removeItem(item.key))}
                          className="p-1.5 hover:bg-stone-100"
                          aria-label="کاهش"
                        >
                          <Minus size={14} />
                        </button>
                      </div>
                      <span className="text-sm font-bold">
                        {formatNumber(item.price * item.quantity)} <span className="text-xs font-normal">تومان</span>
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-stone-200 p-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-stone-600">جمع جزء:</span>
              <span className="text-lg font-extrabold">{formatPrice(subtotal)}</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Link href="/cart" onClick={() => setMiniCartOpen(false)} className="btn btn-outline">
                مشاهده سبد خرید
              </Link>
              <Link href="/checkout" onClick={() => setMiniCartOpen(false)} className="btn btn-dark">
                تسویه حساب
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
