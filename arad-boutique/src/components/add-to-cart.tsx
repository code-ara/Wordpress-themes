"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Heart, Minus, Plus, Ruler, ShoppingBag, X, Zap } from "lucide-react";
import { asset, effectivePrice, toFaDigits } from "@/lib/format";
import type { ProductDetail } from "@/lib/types";
import { useStore } from "./store-context";

type Guide = { head: string[]; rows: string[][] };

const GUIDES: Record<string, Guide> = {
  top: {
    head: ["سایز", "دور سینه", "قد لباس", "عرض شانه"],
    rows: [
      ["S", "۹۶–۱۰۰", "۷۰", "۴۴"],
      ["M", "۱۰۰–۱۰۴", "۷۲", "۴۶"],
      ["L", "۱۰۴–۱۱۰", "۷۴", "۴۸"],
      ["XL", "۱۱۰–۱۱۶", "۷۶", "۵۰"],
      ["XXL", "۱۱۶–۱۲۲", "۷۸", "۵۲"],
    ],
  },
  suit: {
    head: ["سایز", "دور سینه", "دور کمر", "قد مناسب"],
    rows: [
      ["۴۶", "۹۲", "۸۰", "۱۷۰–۱۷۶"],
      ["۴۸", "۹۶", "۸۴", "۱۷۲–۱۷۸"],
      ["۵۰", "۱۰۰", "۸۸", "۱۷۴–۱۸۰"],
      ["۵۲", "۱۰۴", "۹۲", "۱۷۶–۱۸۲"],
      ["۵۴", "۱۰۸", "۹۶", "۱۷۸–۱۸۴"],
      ["۵۶", "۱۱۲", "۱۰۰", "۱۸۰–۱۸۶"],
    ],
  },
  waist: {
    head: ["سایز", "دور کمر", "دور باسن", "قد شلوار"],
    rows: [
      ["۳۰", "۷۶", "۹۴", "۱۰۴"],
      ["۳۱", "۷۹", "۹۷", "۱۰۵"],
      ["۳۲", "۸۱", "۹۹", "۱۰۶"],
      ["۳۳", "۸۴", "۱۰۲", "۱۰۷"],
      ["۳۴", "۸۶", "۱۰۴", "۱۰۸"],
      ["۳۶", "۹۱", "۱۰۹", "۱۰۹"],
      ["۳۸", "۹۶", "۱۱۴", "۱۱۰"],
    ],
  },
  shoe: {
    head: ["سایز", "طول کف پا"],
    rows: [
      ["۴۰", "۲۵٫۵"],
      ["۴۱", "۲۶٫۲"],
      ["۴۲", "۲۶٫۹"],
      ["۴۳", "۲۷٫۵"],
      ["۴۴", "۲۸٫۲"],
      ["۴۵", "۲۸٫۹"],
    ],
  },
};

function guideFor(sizes: string[]): Guide | null {
  const s = sizes[0];
  if (!s) return null;
  if (/^[A-Za-z]/.test(s)) return GUIDES.top;
  const n = Number(s);
  if (!Number.isFinite(n)) return null;
  if (n >= 46) return GUIDES.suit;
  if (n >= 40) return GUIDES.shoe;
  return GUIDES.waist;
}

export function AddToCart({ product }: { product: ProductDetail }) {
  const router = useRouter();
  const { addItem, toggleWishlist, isWished, hydrated } = useStore();
  const [size, setSize] = useState(product.sizes.length === 1 ? product.sizes[0] : "");
  const [color, setColor] = useState(product.colors.length === 1 ? product.colors[0].name : "");
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");
  const [guideOpen, setGuideOpen] = useState(false);
  const outOfStock = product.stock <= 0;
  const wished = hydrated && isWished(product.id);
  const guide = guideFor(product.sizes);

  const add = (goCheckout: boolean) => {
    if (product.colors.length && !color) return setError("لطفاً رنگ مورد نظر را انتخاب کنید.");
    if (product.sizes.length && !size) return setError("لطفاً سایز مورد نظر را انتخاب کنید.");
    setError("");
    const ok = addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        image: asset(product.images[0]),
        price: effectivePrice(product),
        regularPrice: product.price,
        size,
        color,
        stock: product.stock,
      },
      qty,
    );
    if (ok && goCheckout) router.push("/checkout");
  };

  return (
    <div className="mt-6 space-y-6">
      {product.colors.length > 0 && (
        <div>
          <p className="mb-3 text-sm font-bold">
            رنگ: <span className="font-normal text-stone-600">{color || "انتخاب کنید"}</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {product.colors.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => {
                  setColor(c.name);
                  setError("");
                }}
                className={`flex items-center gap-2 rounded-full border py-1.5 pe-4 ps-1.5 text-sm transition ${
                  color === c.name ? "border-ink bg-ink text-white" : "border-stone-300 hover:border-ink"
                }`}
              >
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-black/10"
                  style={{ backgroundColor: c.hex }}
                >
                  {color === c.name && <Check size={14} className="text-white mix-blend-difference" />}
                </span>
                {c.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {product.sizes.length > 0 && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-bold">
              سایز: <span className="font-normal text-stone-600">{size ? toFaDigits(size) : "انتخاب کنید"}</span>
            </p>
            {guide && (
              <button
                type="button"
                onClick={() => setGuideOpen(true)}
                className="flex items-center gap-1 text-xs font-semibold text-brand-700 underline-offset-4 hover:underline"
              >
                <Ruler size={14} />
                راهنمای انتخاب سایز
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setSize(s);
                  setError("");
                }}
                className={`flex h-11 min-w-12 items-center justify-center rounded-md border px-3 text-sm font-semibold transition ${
                  size === s ? "border-ink bg-ink text-white" : "border-stone-300 hover:border-ink"
                }`}
              >
                {toFaDigits(s)}
              </button>
            ))}
          </div>
        </div>
      )}

      <p
        className={`flex items-center gap-2 text-sm font-medium ${
          outOfStock ? "text-red-600" : product.stock <= 5 ? "text-amber-600" : "text-green-700"
        }`}
      >
        <span className={`h-2 w-2 rounded-full ${outOfStock ? "bg-red-600" : product.stock <= 5 ? "bg-amber-500" : "bg-green-600"}`} />
        {outOfStock
          ? "ناموجود — به‌زودی شارژ می‌شود"
          : product.stock <= 5
            ? `تنها ${toFaDigits(product.stock)} عدد در انبار باقی مانده است`
            : "موجود در انبار، آماده ارسال"}
      </p>

      {error && <p className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <div className="flex flex-wrap items-stretch gap-3">
        <div className="flex items-center rounded-md border border-stone-300">
          <button
            type="button"
            onClick={() => setQty((q) => Math.min(product.stock || 1, q + 1))}
            disabled={outOfStock}
            className="px-3 py-3 hover:bg-stone-100 disabled:opacity-40"
            aria-label="افزایش تعداد"
          >
            <Plus size={16} />
          </button>
          <span className="w-10 text-center font-bold">{toFaDigits(qty)}</span>
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            disabled={outOfStock}
            className="px-3 py-3 hover:bg-stone-100 disabled:opacity-40"
            aria-label="کاهش تعداد"
          >
            <Minus size={16} />
          </button>
        </div>
        <button type="button" onClick={() => add(false)} disabled={outOfStock} className="btn btn-dark flex-1 py-3.5 text-[15px]">
          <ShoppingBag size={18} />
          افزودن به سبد خرید
        </button>
        <button
          type="button"
          onClick={() =>
            toggleWishlist({
              id: product.id,
              slug: product.slug,
              name: product.name,
              image: asset(product.images[0]),
              price: product.price,
              salePrice: product.salePrice,
            })
          }
          className={`flex w-12 items-center justify-center rounded-md border transition ${
            wished ? "border-red-200 bg-red-50 text-red-600" : "border-stone-300 hover:border-ink"
          }`}
          aria-label="علاقه‌مندی"
        >
          <Heart size={19} className={wished ? "fill-red-600" : ""} />
        </button>
      </div>
      {!outOfStock && (
        <button type="button" onClick={() => add(true)} className="btn btn-brand w-full py-3.5 text-[15px]">
          <Zap size={18} />
          خرید سریع
        </button>
      )}

      {guideOpen && guide && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-black/60" onClick={() => setGuideOpen(false)} />
          <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-bold">
                <Ruler size={20} className="text-brand-600" />
                راهنمای انتخاب سایز
              </h3>
              <button onClick={() => setGuideOpen(false)} aria-label="بستن" className="rounded p-1 hover:bg-stone-100">
                <X size={20} />
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-center text-sm">
                <thead>
                  <tr className="bg-cream">
                    {guide.head.map((h) => (
                      <th key={h} className="p-2.5 font-bold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {guide.rows.map((r) => (
                    <tr key={r[0]} className="border-b border-stone-100">
                      {r.map((c, i) => (
                        <td key={i} className={`p-2.5 ${i === 0 ? "font-bold" : "text-stone-600"}`}>
                          {c}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-xs leading-6 text-stone-500">
              تمامی اندازه‌ها به سانتی‌متر است. در صورت تردید بین دو سایز، با پشتیبانی تماس بگیرید تا رایگان راهنمایی‌تان کنیم.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
