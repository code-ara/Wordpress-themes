"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/cart-context";
import { formatToman, toFaDigits } from "@/lib/format";

type Props = {
  product: {
    id: number;
    slug: string;
    title: string;
    image: string;
    price: number;
    karat: number;
    weight: number;
    stock: number;
  };
};

export function AddToCart({ product }: Props) {
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);
  const soldOut = product.stock <= 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <span className="text-sm font-bold text-ink-soft">تعداد:</span>
        <div className="flex items-center gap-2 rounded-xl border border-cream-dark bg-white p-1">
          <button
            type="button"
            onClick={() => setQty((prev) => Math.min(product.stock || 1, prev + 1))}
            className="grid h-8 w-8 place-items-center rounded-lg bg-cream text-lg font-black text-ink"
          >
            +
          </button>
          <span className="w-8 text-center font-black">{toFaDigits(qty)}</span>
          <button
            type="button"
            onClick={() => setQty((prev) => Math.max(1, prev - 1))}
            className="grid h-8 w-8 place-items-center rounded-lg bg-cream text-lg font-black text-ink"
          >
            −
          </button>
        </div>
        <span className="text-xs text-ink-soft/70">
          {soldOut ? "موجودی فعلی صفر است" : `${toFaDigits(product.stock)} عدد در انبار`}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={soldOut}
          onClick={() => addItem(product, qty)}
          className="btn btn-gold flex-1 sm:flex-none"
        >
          🛒 افزودن به سبد خرید
        </button>
        <Link href="/cart" className="btn btn-outline">
          مشاهده سبد
        </Link>
      </div>

      <div className="rounded-xl border border-gold-200 bg-gold-50 p-3 text-sm font-bold text-gold-800">
        جمع این قطعه: {formatToman(product.price * qty)} تومان
      </div>
    </div>
  );
}
