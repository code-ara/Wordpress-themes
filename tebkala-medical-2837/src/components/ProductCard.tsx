"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useCart } from "./CartContext";
import {
  calcDiscountPercent,
  formatToman,
  toPersianDigits,
} from "@/lib/format";
import {
  ShoppingCart,
  Star,
  ShieldCheck,
  Check,
  Eye,
  Loader2,
} from "lucide-react";

export type ProductCardItem = {
  id: number;
  title: string;
  slug: string;
  sku: string;
  brand: string;
  categoryName?: string;
  price: number;
  salePrice: number | null;
  stock: number;
  imageUrl: string;
  warranty: string;
  licenseCode: string;
  rating: number;
  reviewCount: number;
  isFlashSale?: boolean;
};

export default function ProductCard({
  product,
  compact = false,
}: {
  product: ProductCardItem;
  compact?: boolean;
}) {
  const { addToCart } = useCart();
  const [adding, setAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const discount = calcDiscountPercent(product.price, product.salePrice);
  const effectivePrice = product.salePrice ?? product.price;
  const outOfStock = product.stock <= 0;

  const handleAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock || adding) return;
    setAdding(true);
    const ok = await addToCart(product.id, 1, true);
    setAdding(false);
    if (ok) {
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1800);
    }
  };

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/80 hover:border-teal-300 hover:shadow-[0_12px_32px_rgba(15,118,110,0.09)] transition-all duration-300 flex flex-col overflow-hidden">
      {/* Image Canvas */}
      <Link
        href={`/product/${product.slug}`}
        className={`relative block bg-white overflow-hidden ${
          compact ? "h-44 p-4" : "h-56 p-5"
        }`}
      >
        {/* Top Badges */}
        <div className="absolute top-3 right-3 z-10 flex flex-col gap-1.5 items-start">
          {discount > 0 && (
            <span className="px-2.5 py-0.5 rounded-full bg-red-500 text-white text-[11px] font-bold shadow-sm">
              {toPersianDigits(discount)}٪ تخفیف
            </span>
          )}
          {product.stock > 0 && product.stock <= 10 && (
            <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold">
              تنها {toPersianDigits(product.stock)} عدد
            </span>
          )}
        </div>

        {/* IMED Badge */}
        <div className="absolute top-3 left-3 z-10">
          <span
            title={`کد مجوز: ${product.licenseCode}`}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-teal-50/95 border border-teal-200/70 text-teal-800 text-[10px] font-bold"
          >
            <ShieldCheck className="w-3 h-3 text-teal-600" />
            <span>IMED</span>
          </span>
        </div>

        <img
          src={product.imageUrl}
          alt={product.title}
          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
        />

        {/* Quick View Hover Pill */}
        <div className="absolute bottom-2.5 inset-x-3 flex justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/80 backdrop-blur-sm text-white text-[11px] font-medium">
            <Eye className="w-3.5 h-3.5" />
            <span>مشاهده مشخصات فنی</span>
          </span>
        </div>
      </Link>

      {/* Content */}
      <div className="p-4 pt-3 border-t border-slate-100 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 mb-1.5">
          <span className="font-semibold text-teal-700 truncate">
            {product.brand}
          </span>
          <span className="inline-flex items-center gap-1 text-amber-500 font-bold shrink-0">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span className="text-slate-700">
              {toPersianDigits(product.rating.toFixed(1))}
            </span>
          </span>
        </div>

        <Link
          href={`/product/${product.slug}`}
          className="text-sm font-bold text-slate-800 hover:text-teal-700 transition-colors line-clamp-2 leading-6 min-h-[3rem]"
        >
          {product.title}
        </Link>

        {/* Stock & Warranty mini indicator */}
        <div className="mt-2 flex items-center justify-between text-[11px]">
          {outOfStock ? (
            <span className="text-red-600 font-semibold">ناموجود در انبار</span>
          ) : (
            <span className="text-emerald-700 font-medium flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              موجود و آماده ارسال
            </span>
          )}
          <span className="text-slate-400 truncate max-w-[110px]" title={product.warranty}>
            {product.sku}
          </span>
        </div>

        {/* Price + Action */}
        <div className="mt-auto pt-3.5 flex items-end justify-between gap-2 border-t border-slate-100/80">
          <div>
            {product.salePrice && product.salePrice < product.price ? (
              <>
                <div className="text-xs text-slate-400 line-through">
                  {formatToman(product.price)}
                </div>
                <div className="text-[15px] font-black text-slate-900">
                  {formatToman(effectivePrice)}
                </div>
              </>
            ) : (
              <div className="text-[15px] font-black text-slate-900 pt-3">
                {formatToman(effectivePrice)}
              </div>
            )}
          </div>

          <button
            onClick={handleAdd}
            disabled={outOfStock || adding}
            className={`h-10 px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer shrink-0 ${
              outOfStock
                ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                : justAdded
                ? "bg-emerald-600 text-white"
                : "bg-teal-700 hover:bg-teal-800 text-white shadow-sm shadow-teal-700/15"
            }`}
          >
            {adding ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : justAdded ? (
              <>
                <Check className="w-4 h-4" />
                <span>اضافه شد</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-4 h-4" />
                <span>{compact ? "خرید" : "افزودن"}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
