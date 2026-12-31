"use client";

import { useState } from "react";
import { BagIcon, CheckIcon } from "@/components/icons";
import { QtyStepper } from "@/components/qty-stepper";
import type { ProductColor } from "@/db/schema";
import { cart } from "@/lib/cart";
import { toFa } from "@/lib/format";
import { MAX_QTY_PER_ITEM } from "@/lib/shop-config";

type Props = {
  product: {
    id: number;
    slug: string;
    name: string;
    image: string;
    price: number;
    stock: number;
    sizes: string[];
    colors: ProductColor[];
  };
};

export function AddToCart({ product }: Props) {
  const [size, setSize] = useState<string | null>(product.sizes.length === 1 ? product.sizes[0] : null);
  const [color, setColor] = useState<string>(product.colors[0]?.name ?? "");
  const [qty, setQty] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState(false);

  const soldOut = product.stock <= 0;
  const max = Math.max(1, Math.min(product.stock, MAX_QTY_PER_ITEM));

  function add() {
    if (product.sizes.length > 0 && !size) {
      setError("پیش از افزودن به سبد، سایز را انتخاب کنید.");
      return;
    }
    setError(null);
    cart.add(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        image: product.image,
        price: product.price,
        size: size ?? "",
        color,
        maxQty: max,
      },
      qty,
    );
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2500);
  }

  return (
    <div className="space-y-6">
      {product.colors.length > 0 && (
        <fieldset>
          <legend className="text-sm font-medium">
            رنگ: <span className="font-normal text-graphite">{color}</span>
          </legend>
          <div className="mt-2.5 flex flex-wrap gap-2.5" role="radiogroup" aria-label="انتخاب رنگ">
            {product.colors.map((c) => {
              const active = c.name === color;
              return (
                <button
                  key={c.name}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  aria-label={c.name}
                  title={c.name}
                  onClick={() => setColor(c.name)}
                  className={`grid h-11 w-11 cursor-pointer place-items-center rounded-full border transition-colors ${
                    active ? "border-ink" : "border-transparent hover:border-ink/30"
                  }`}
                >
                  <span className="h-8 w-8 rounded-full border border-ink/15" style={{ backgroundColor: c.hex }} />
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {product.sizes.length > 0 && (
        <fieldset>
          <legend className="text-sm font-medium">
            سایز{size ? ":" : ""} {size && <span className="font-normal text-graphite">{toFa(size)}</span>}
          </legend>
          <div className="mt-2.5 flex flex-wrap gap-2" role="radiogroup" aria-label="انتخاب سایز">
            {product.sizes.map((sz) => {
              const active = sz === size;
              return (
                <button
                  key={sz}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  disabled={soldOut}
                  onClick={() => {
                    setSize(sz);
                    setError(null);
                  }}
                  className={`h-12 min-w-14 cursor-pointer rounded-[3px] border px-3 text-[15px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                    active
                      ? "border-ink bg-ink text-chalk"
                      : "border-line bg-white text-ink hover:border-ink"
                  }`}
                >
                  {toFa(sz)}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      <div>
        <div className="flex flex-wrap items-stretch gap-3">
          {!soldOut && <QtyStepper value={qty} max={max} onChange={setQty} label="تعداد" />}
          <button
            type="button"
            onClick={add}
            disabled={soldOut}
            className="btn btn-tape min-w-52 flex-1 text-base"
          >
            {soldOut ? (
              "ناموجود"
            ) : added ? (
              <>
                <CheckIcon /> به سبد اضافه شد
              </>
            ) : (
              <>
                <BagIcon /> افزودن به سبد خرید
              </>
            )}
          </button>
        </div>
        <p role="alert" className="field-error min-h-5">
          {error}
        </p>
        {!soldOut && product.stock <= 3 && (
          <p className="text-[13px] font-medium text-wine">فقط {toFa(product.stock)} عدد در انبار مانده است.</p>
        )}
        {soldOut && (
          <p className="text-[13px] text-muted">
            این کالا فعلاً تمام شده است. برای اطلاع از موجودی دوباره با فروشگاه تماس بگیرید.
          </p>
        )}
      </div>
    </div>
  );
}
