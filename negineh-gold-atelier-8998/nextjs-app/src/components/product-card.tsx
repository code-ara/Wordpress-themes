"use client";

import Link from "next/link";
import { useCart } from "@/components/cart-context";
import { formatToman, formatWeight, toFaDigits } from "@/lib/format";

export type CardProduct = {
  id: number;
  slug: string;
  title: string;
  price: number;
  karat: number;
  weight: string | number;
  image: string;
  stock: number;
  isNew: boolean;
  rating: string | number;
  ratingCount: number;
  sales: number;
  shortDesc: string;
};

export function ProductCard({ product }: { product: CardProduct }) {
  const { addItem } = useCart();
  const weight = Number(product.weight);
  const soldOut = product.stock <= 0;

  return (
    <div className="card group flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-xl">
      <Link href={`/product/${product.slug}`} className="relative block overflow-hidden">
        <img
          src={product.image}
          alt={product.title}
          loading="lazy"
          className="h-60 w-full bg-cream object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute top-3 right-3 flex flex-col gap-1.5">
          {product.isNew ? <span className="badge badge-dark">جدید</span> : null}
          {product.sales > 90 ? <span className="badge badge-gold">پرفروش</span> : null}
          {soldOut ? <span className="badge bg-rose-600 text-white">ناموجود</span> : null}
        </div>
        <span className="absolute bottom-3 left-3 rounded-lg bg-black/65 px-2 py-1 text-[11px] font-bold text-gold-100">
          {toFaDigits(product.karat)} عیار · {formatWeight(weight)}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <Link
          href={`/product/${product.slug}`}
          className="line-clamp-1 text-[15px] font-black text-ink hover:text-gold-600"
        >
          {product.title}
        </Link>
        <p className="mt-1 line-clamp-2 text-xs leading-6 text-ink-soft/80">{product.shortDesc}</p>

        <div className="mt-3 flex items-center gap-1 text-[12px] text-gold-500">
          <span>★★★★★</span>
          <span className="font-bold text-ink-soft">{toFaDigits(Number(product.rating))}</span>
          <span className="text-ink-soft/60">({toFaDigits(product.ratingCount)} دیدگاه)</span>
        </div>

        <div className="mt-4 flex items-end justify-between border-t border-dashed border-cream-dark pt-3">
          <div>
            <div className="text-[11px] text-ink-soft/70">قیمت با اجرت و مالیات</div>
            <div className="price text-[17px]">
              {formatToman(product.price)} <span className="text-xs">تومان</span>
            </div>
          </div>
          <button
            type="button"
            disabled={soldOut}
            onClick={() =>
              addItem({
                id: product.id,
                slug: product.slug,
                title: product.title,
                image: product.image,
                price: product.price,
                karat: product.karat,
                weight,
              })
            }
            className="btn btn-gold !px-3 !py-2 !text-[13px]"
          >
            🛒 افزودن
          </button>
        </div>
      </div>
    </div>
  );
}
