"use client";
import Link from "next/link";
import { Star, ShoppingCart, Heart } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/data";

export type CardProduct = {
  id: number;
  name: string;
  slug: string;
  brand: string;
  price: number;
  oldPrice?: number | null;
  rating: string;
  reviewsCount: number;
  image: string;
  stock: number;
  isNew?: boolean | null;
  isBestseller?: boolean | null;
};

export default function ProductCard({ p }: { p: CardProduct }) {
  const { add } = useCart();
  const [liked, setLiked] = useState(false);
  const discount = p.oldPrice ? Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100) : 0;

  return (
    <div className="bg-white rounded-2xl border hover:shadow-xl hover:-translate-y-1 transition overflow-hidden group flex flex-col">
      <div className="relative aspect-square overflow-hidden bg-slate-100">
        <Link href={`/product/${p.slug}`}>
          <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" loading="lazy" />
        </Link>
        <div className="absolute top-2 right-2 flex flex-col gap-1">
          {discount > 0 && <span className="bg-rose-600 text-white text-[11px] font-bold px-2 py-1 rounded-full">٪{discount} تخفیف</span>}
          {p.isNew && <span className="bg-emerald-600 text-white text-[11px] font-bold px-2 py-1 rounded-full">جدید</span>}
          {p.isBestseller && <span className="bg-amber-500 text-white text-[11px] font-bold px-2 py-1 rounded-full">پرفروش</span>}
        </div>
        <button onClick={() => setLiked(!liked)} className={`absolute top-2 left-2 w-8 h-8 rounded-full grid place-items-center shadow ${liked ? "bg-rose-600 text-white" : "bg-white text-slate-500"}`}>
          <Heart size={16} fill={liked ? "currentColor" : "none"} />
        </button>
        {p.stock <= 10 && p.stock > 0 && <span className="absolute bottom-2 right-2 bg-white/90 text-rose-600 text-[11px] font-bold px-2 py-1 rounded-full">فقط {p.stock} عدد مانده</span>}
        {p.stock === 0 && <span className="absolute inset-0 bg-white/70 grid place-items-center font-bold text-slate-700">ناموجود</span>}
      </div>
      <div className="p-3 flex flex-col flex-1">
        <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
          <span className="bg-slate-100 px-2 py-0.5 rounded-full">{p.brand}</span>
          <span className="flex items-center gap-1"><Star size={12} className="fill-amber-400 text-amber-400" /> {p.rating} ({p.reviewsCount})</span>
        </div>
        <Link href={`/product/${p.slug}`} className="font-medium text-sm leading-6 line-clamp-2 hover:text-orange-600 min-h-[48px]">{p.name}</Link>
        <div className="mt-auto pt-2">
          {p.oldPrice && <div className="text-xs text-slate-400 line-through">{formatPrice(p.oldPrice)}</div>}
          <div className="flex items-center justify-between">
            <div className="font-black text-orange-600">{formatPrice(p.price)}</div>
            <button
              disabled={p.stock === 0}
              onClick={() => add({ id: p.id, slug: p.slug, name: p.name, brand: p.brand, price: p.price, image: p.image })}
              className="bg-slate-900 hover:bg-orange-600 disabled:opacity-40 text-white p-2.5 rounded-xl transition"
              title="افزودن به سبد"
            >
              <ShoppingCart size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
