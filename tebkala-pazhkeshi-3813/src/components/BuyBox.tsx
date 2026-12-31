"use client";

import { useState } from "react";
import { ShoppingCart, Zap, Minus, Plus, Truck, ShieldCheck } from "lucide-react";
import type { Product } from "@/lib/catalog";
import { formatPrice, toFa, discountPercent } from "@/lib/format";
import { useCart } from "./CartContext";

export default function BuyBox({ p }: { p: Product }) {
  const { add, setOpen } = useCart();
  const [qty, setQty] = useState(1);
  const disc = discountPercent(p.price, p.comparePrice);
  const shipping = p.price * qty >= 2000000 ? 0 : 85000;

  return (
    <div className="bg-white rounded-3xl border-2 border-teal-100 p-5 shadow-[0_10px_40px_rgba(13,148,136,0.08)]">
      {disc > 0 && (
        <p className="inline-block bg-rose-500 text-white text-[12px] font-black px-3 py-1.5 rounded-full mb-3">٪{toFa(disc)} تخفیف شگفت‌انگیز</p>
      )}
      <div className="flex items-center gap-1.5 text-[12px] font-bold text-emerald-700">
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
        {p.stock > 0 ? `موجود در انبار (${toFa(p.stock)} عدد)` : "ناموجود"}
      </div>
      {p.comparePrice && p.comparePrice > p.price && (
        <p className="text-[13px] text-slate-400 line-through mt-3">{formatPrice(p.comparePrice)}</p>
      )}
      <p className="font-black text-[26px] text-slate-900">{formatPrice(p.price)}</p>
      <p className="text-[12px] text-slate-400 mt-1 flex items-center gap-1"><Truck size={13} /> هزینه ارسال: {shipping === 0 ? <b className="text-emerald-600">رایگان 🎉</b> : formatPrice(shipping)}</p>

      <div className="flex items-center gap-2 mt-4">
        <span className="text-[12.5px] font-bold text-slate-500">تعداد:</span>
        <div className="flex items-center gap-1 bg-slate-100 rounded-xl p-1">
          <button onClick={() => setQty(Math.min(p.stock || 99, qty + 1))} className="w-9 h-9 grid place-items-center rounded-lg bg-white shadow-sm hover:text-teal-700"><Plus size={15} /></button>
          <span className="w-9 text-center font-black">{toFa(qty)}</span>
          <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-9 h-9 grid place-items-center rounded-lg bg-white shadow-sm hover:text-teal-700"><Minus size={15} /></button>
        </div>
      </div>

      <button
        onClick={() => { add({ slug: p.slug, name: p.name, price: p.price, comparePrice: p.comparePrice, image: p.image, brandName: p.brandName }, qty); setOpen(true); }}
        className="mt-4 w-full py-4 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-black text-[15px] flex items-center justify-center gap-2 transition shadow-lg shadow-teal-600/25"
      >
        <ShoppingCart size={19} /> افزودن به سبد خرید
      </button>
      <button
        onClick={() => { add({ slug: p.slug, name: p.name, price: p.price, comparePrice: p.comparePrice, image: p.image }, qty); window.location.href = "/checkout"; }}
        className="mt-2 w-full py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black text-[14px] flex items-center justify-center gap-2 transition"
      >
        <Zap size={17} /> خرید فوری
      </button>

      <div className="mt-4 pt-4 border-t border-dashed border-slate-200 text-[12px] text-slate-500 space-y-1.5">
        <p className="flex items-center gap-1.5"><ShieldCheck size={14} className="text-teal-600" /> گارانتی شرکتی + فاکتور رسمی</p>
        <p>🚚 تهران: امروز / شهرستان: ۱ تا ۲ روز کاری</p>
        <p>💳 امکان خرید اقساطی با اسنپ‌پی و دیجی‌پی</p>
      </div>
    </div>
  );
}
