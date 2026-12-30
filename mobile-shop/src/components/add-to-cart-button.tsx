"use client";

import { useState } from "react";
import { useCart } from "@/lib/cart-context";

export type CartProductInput = {
  id: number;
  slug: string;
  name: string;
  brand: string;
  imageUrl: string;
  price: number;
  stock: number;
};

export function AddToCartButton({
  product,
  withQuantity = false,
  className = "",
  label = "افزودن به سبد خرید",
}: {
  product: CartProductInput;
  withQuantity?: boolean;
  className?: string;
  label?: string;
}) {
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const outOfStock = product.stock <= 0;

  if (outOfStock) {
    return (
      <button
        type="button"
        disabled
        className={`cursor-not-allowed rounded-2xl bg-ink-100 px-4 py-2.5 text-sm font-semibold text-ink-600/60 ${className}`}
      >
        ناموجود
      </button>
    );
  }

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {withQuantity && (
        <div className="flex items-center gap-1 rounded-2xl border border-ink-100 bg-white p-1">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
            className="grid h-8 w-8 place-items-center rounded-xl bg-ink-50 text-lg font-bold text-ink-700 transition hover:bg-brand-50 hover:text-brand-600"
            aria-label="افزایش تعداد"
          >
            +
          </button>
          <span className="w-8 text-center text-sm font-bold">{quantity}</span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="grid h-8 w-8 place-items-center rounded-xl bg-ink-50 text-lg font-bold text-ink-700 transition hover:bg-brand-50 hover:text-brand-600"
            aria-label="کاهش تعداد"
          >
            −
          </button>
        </div>
      )}
      <button
        type="button"
        onClick={() => {
          addItem(
            {
              id: product.id,
              slug: product.slug,
              name: product.name,
              brand: product.brand,
              imageUrl: product.imageUrl,
              price: product.price,
              maxQuantity: product.stock,
            },
            withQuantity ? quantity : 1,
          );
          setAdded(true);
          window.setTimeout(() => setAdded(false), 1600);
        }}
        className={`flex-1 rounded-2xl px-4 py-2.5 text-sm font-semibold text-white shadow-lg transition ${
          added
            ? "bg-emerald-500 shadow-emerald-500/25"
            : "bg-brand-500 shadow-brand-500/25 hover:bg-brand-600"
        }`}
      >
        {added ? "✓ به سبد اضافه شد" : label}
      </button>
    </div>
  );
}
