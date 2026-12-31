"use client";

import { useState } from "react";
import { IconBag } from "@/components/icons";
import { QtyStepper } from "@/components/qty-stepper";
import { useCart } from "@/lib/cart";
import type { ProductCardData } from "@/lib/types";
import { effectivePrice, faNum } from "@/lib/utils";

export function AddToCart({ product }: { product: ProductCardData }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const out = product.stock <= 0;

  return (
    <div className="space-y-3">
      {out ? (
        <button type="button" disabled className="btn-dark w-full sm:w-auto">
          فعلاً ناموجود شد
        </button>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <QtyStepper value={qty} onChange={setQty} max={product.stock} />
          <button
            type="button"
            onClick={() =>
              add(
                {
                  id: product.id,
                  slug: product.slug,
                  name: product.name,
                  image: product.image,
                  price: effectivePrice(product),
                  stock: product.stock,
                },
                qty
              )
            }
            className="btn-rose flex-1 px-8 sm:flex-none"
          >
            <IconBag className="h-5 w-5" />
            افزودن به سبد خرید
          </button>
        </div>
      )}
      {!out && product.stock <= 5 && (
        <p className="text-xs font-bold text-amber-600">
          ⚠ فقط {faNum(product.stock)} عدد در انبار باقی مانده — عجله کنید!
        </p>
      )}
    </div>
  );
}