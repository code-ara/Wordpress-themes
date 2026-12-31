"use client";

import Link from "next/link";
import { ShoppingBag, Star, Scale, Eye } from "lucide-react";
import type { Product } from "@/db/schema";
import { useCart } from "@/context/CartContext";
import { categoryLabel, toFa, toFaDecimal } from "@/lib/shop";

export default function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();
  const discount = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;
  const out = product.stock <= 0;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-3xl border border-amber-900/10 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-amber-500/10">
      <Link href={`/product/${product.id}`} className="relative block aspect-[4/3] overflow-hidden bg-stone-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
        <span className="absolute top-3 right-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-stone-700 backdrop-blur">
          {categoryLabel(product.category)}
        </span>
        {discount > 0 && (
          <span className="absolute top-3 left-3 rounded-full bg-rose-600 px-2.5 py-1 text-[11px] font-black text-white">
            {discount.toLocaleString("fa-IR")}٪ تخفیف
          </span>
        )}
        {product.featured && (
          <span className="absolute bottom-3 right-3 rounded-full bg-amber-500 px-2.5 py-1 text-[11px] font-black text-white">پرفروش</span>
        )}
        <span className="absolute bottom-3 left-3 flex items-center gap-1 rounded-full bg-black/50 px-2 py-1 text-[11px] font-bold text-amber-300 backdrop-blur">
          <Eye className="h-3.5 w-3.5" /> مشاهده
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-center justify-between text-[12px] text-stone-500">
          <span className="flex items-center gap-1">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {toFaDecimal(product.rating, 1)}
          </span>
          <span className="flex items-center gap-1">
            <Scale className="h-3.5 w-3.5" />
            {toFaDecimal(product.weight)} گرم · {toFa(product.karat)} عیار
          </span>
        </div>

        <Link href={`/product/${product.id}`} className="mb-2 line-clamp-1 text-[15px] font-extrabold text-stone-900 hover:text-amber-700">
          {product.name}
        </Link>

        <div className="mt-auto">
          {product.oldPrice && (
            <div className="text-[13px] text-stone-400 line-through">{toFa(product.oldPrice)} تومان</div>
          )}
          <div className="flex items-end justify-between gap-2">
            <div>
              <span className="text-lg font-black text-stone-900">{toFa(product.price)}</span>
              <span className="mr-1 text-[12px] font-bold text-amber-700">تومان</span>
            </div>
            <button
              disabled={out}
              onClick={() => add(product)}
              className="flex items-center gap-1.5 rounded-full bg-stone-900 px-3.5 py-2 text-[13px] font-bold text-amber-50 transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:bg-stone-300"
            >
              <ShoppingBag className="h-4 w-4" />
              {out ? "ناموجود" : "افزودن"}
            </button>
          </div>
          {product.stock > 0 && product.stock <= 3 && (
            <div className="mt-2 text-[11px] font-bold text-rose-600">تنها {toFa(product.stock)} عدد باقی مانده!</div>
          )}
        </div>
      </div>
    </article>
  );
}
