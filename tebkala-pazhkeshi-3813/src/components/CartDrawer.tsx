"use client";

import Link from "next/link";
import { X, Trash2, Minus, Plus, ShoppingCart, Truck } from "lucide-react";
import { useCart } from "./CartContext";
import { formatPrice, toFa } from "@/lib/format";

export default function CartDrawer() {
  const { items, isOpen, setOpen, setQty, remove, subtotal, savings } = useCart();
  const FREE_LIMIT = 2000000;
  const progress = Math.min(100, (subtotal / FREE_LIMIT) * 100);

  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[60]">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" onClick={() => setOpen(false)} />
      <aside className="absolute left-0 top-0 h-full w-[420px] max-w-[92vw] bg-white shadow-2xl flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-slate-100">
          <h3 className="font-black text-lg flex items-center gap-2">
            <ShoppingCart size={20} className="text-teal-700" /> سبد خرید
            <span className="text-xs font-bold bg-teal-100 text-teal-800 px-2 py-1 rounded-full">{toFa(items.length)} قلم</span>
          </h3>
          <button onClick={() => setOpen(false)} className="p-2 rounded-lg hover:bg-slate-100"><X size={20} /></button>
        </div>

        <div className="px-4 pt-3">
          <div className="rounded-xl bg-slate-50 p-3 text-[12.5px]">
            <p className="flex items-center gap-1.5 font-semibold text-slate-700"><Truck size={15} className="text-teal-700" />
              {subtotal >= FREE_LIMIT ? "تبریک! ارسال سفارش شما رایگان شد 🎉" : `برای ارسال رایگان ${formatPrice(FREE_LIMIT - subtotal)} مانده`}
            </p>
            <div className="h-2 mt-2 rounded-full bg-slate-200 overflow-hidden">
              <div className="h-full bg-gradient-to-l from-teal-500 to-cyan-500 rounded-full transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {items.length === 0 && (
            <div className="text-center py-14 text-slate-400">
              <ShoppingCart size={48} className="mx-auto mb-3 opacity-30" />
              <p className="font-bold text-slate-500">سبد خرید شما خالی است</p>
              <p className="text-sm mt-1">از فروشگاه تجهیزات پزشکی دیدن کنید</p>
              <Link href="/shop" onClick={() => setOpen(false)} className="inline-block mt-4 px-6 py-2.5 rounded-xl bg-teal-600 text-white font-bold text-sm">رفتن به فروشگاه</Link>
            </div>
          )}
          {items.map((i) => (
            <div key={i.slug} className="flex gap-3 p-3 rounded-2xl border border-slate-100 hover:border-teal-200 transition">
              <img src={i.image} alt={i.name} className="w-20 h-20 rounded-xl object-cover bg-slate-100 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="font-bold text-[13px] leading-5 line-clamp-2">{i.name}</p>
                <p className="text-[12px] text-teal-700 font-bold mt-1">{formatPrice(i.price)}</p>
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
                    <button onClick={() => setQty(i.slug, i.qty + 1)} className="w-7 h-7 grid place-items-center rounded-md hover:bg-white"><Plus size={14} /></button>
                    <span className="w-7 text-center font-extrabold text-sm">{toFa(i.qty)}</span>
                    <button onClick={() => setQty(i.slug, i.qty - 1)} className="w-7 h-7 grid place-items-center rounded-md hover:bg-white"><Minus size={14} /></button>
                  </div>
                  <button onClick={() => remove(i.slug)} className="p-2 text-slate-400 hover:text-rose-600"><Trash2 size={16} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {items.length > 0 && (
          <div className="p-4 border-t border-slate-100 space-y-2 bg-white">
            {savings > 0 && <p className="flex justify-between text-[13px] text-emerald-700 font-bold"><span>سود شما از تخفیف</span><span>{formatPrice(savings)}</span></p>}
            <p className="flex justify-between font-black text-[15px]"><span>جمع سبد</span><span className="text-teal-800">{formatPrice(subtotal)}</span></p>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Link href="/cart" onClick={() => setOpen(false)} className="text-center py-3 rounded-xl border-2 border-slate-900 font-bold text-sm">مشاهده سبد</Link>
              <Link href="/checkout" onClick={() => setOpen(false)} className="text-center py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm">تسویه حساب</Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
