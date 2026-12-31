"use client";

import Link from "next/link";
import { Star, ShoppingCart, Heart, Zap } from "lucide-react";
import { useState } from "react";
import type { Product } from "@/lib/catalog";
import { formatPrice, toFa, discountPercent } from "@/lib/format";
import { useCart } from "./CartContext";

export function Stars({ rating, size = 13 }: { rating: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" dir="ltr">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star key={s} size={size} className={s <= Math.round(rating) ? "fill-amber-400 text-amber-400" : "fill-slate-200 text-slate-200"} />
      ))}
    </span>
  );
}

export default function ProductCard({ p }: { p: Product }) {
  const { add, setOpen } = useCart();
  const [fav, setFav] = useState(false);
  const disc = discountPercent(p.price, p.comparePrice);

  return (
    <div className="group relative bg-white rounded-2xl border border-slate-100 hover:border-teal-200 hover:shadow-[0_18px_45px_rgba(13,148,136,0.12)] transition-all duration-300 overflow-hidden flex flex-col">
      <div className="relative aspect-square overflow-hidden bg-slate-100">
        <Link href={`/product/${p.slug}`}>
          <img src={p.image} alt={p.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        </Link>
        <div className="absolute top-3 right-3 flex flex-col gap-1.5">
          {disc > 0 && <span className="bg-rose-500 text-white text-[11px] font-black px-2.5 py-1 rounded-full shadow">٪{toFa(disc)} تخفیف</span>}
          {p.isNew && <span className="bg-emerald-500 text-white text-[11px] font-black px-2.5 py-1 rounded-full">جدید</span>}
        </div>
        <button
          onClick={() => setFav(!fav)}
          className={`absolute top-3 left-3 w-9 h-9 rounded-full grid place-items-center shadow transition ${fav ? "bg-rose-500 text-white" : "bg-white/90 text-slate-500 hover:text-rose-500"}`}
          aria-label="علاقه‌مندی"
        >
          <Heart size={17} className={fav ? "fill-current" : ""} />
        </button>
        {p.stock <= 8 && <span className="absolute bottom-3 right-3 bg-amber-400/95 text-[11px] font-black px-2.5 py-1 rounded-full">تنها {toFa(p.stock)} عدد مانده!</span>}
      </div>

      <div className="p-3.5 flex flex-col flex-1">
        <div className="flex items-center justify-between text-[11px] text-slate-400 font-semibold">
          <span>{p.brandName}</span>
          <span className="flex items-center gap-1"><Stars rating={p.rating} /><span className="text-slate-500">({toFa(p.reviewsCount)})</span></span>
        </div>
        <Link href={`/product/${p.slug}`} className="mt-1.5 font-bold text-[13.5px] leading-6 line-clamp-2 hover:text-teal-700 transition min-h-[48px]">
          {p.name}
        </Link>
        <p className="text-[11.5px] text-slate-400 line-clamp-1 mt-1">{p.shortDesc}</p>

        <div className="mt-auto pt-3">
          <div className="flex items-end justify-between">
            <div>
              {p.comparePrice && p.comparePrice > p.price && (
                <p className="text-[12px] text-slate-400 line-through">{formatPrice(p.comparePrice)}</p>
              )}
              <p className="font-black text-[16px] text-slate-900">{formatPrice(p.price)}</p>
            </div>
            {p.soldCount > 1000 && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-orange-600 bg-orange-50 px-2 py-1 rounded-full"><Zap size={12} /> پرفروش</span>
            )}
          </div>
          <button
            onClick={() => { add({ slug: p.slug, name: p.name, price: p.price, comparePrice: p.comparePrice, image: p.image, brandName: p.brandName }); setOpen(true); }}
            className="mt-3 w-full h-10 rounded-xl bg-teal-600/10 hover:bg-teal-600 text-teal-800 hover:text-white font-bold text-[13px] flex items-center justify-center gap-2 transition"
          >
            <ShoppingCart size={16} /> افزودن به سبد
          </button>
        </div>
      </div>
    </div>
  );
}
