"use client";

import Link from "next/link";
import { useStore } from "@/components/store";
import {
  CartIcon,
  CompareIcon,
  HeartIcon,
  LeafIcon,
} from "@/components/icons";
import { DiscountBadge, PriceRow, Rating } from "@/components/ui";
import { cn, formatNumber } from "@/lib/format";
import type { ProductCardData } from "@/lib/types";

export function ProductCard({
  product,
  view = "grid",
  priority = false,
}: {
  product: ProductCardData;
  view?: "grid" | "list";
  priority?: boolean;
}) {
  const { addToCart, toggleWishlist, isWishlisted, toggleCompare, isCompared } =
    useStore();
  const soldOut = product.stock <= 0;
  const wished = isWishlisted(product.id);
  const compared = isCompared(product.id);

  const mini = {
    id: product.id,
    slug: product.slug,
    name: product.name,
    brand: product.brand,
    price: product.price,
    oldPrice: product.oldPrice,
    image: product.image,
  };

  if (view === "list") {
    return (
      <article className="card-soft group flex flex-col gap-4 p-3 transition hover:border-brand-200 hover:shadow-[0_18px_40px_-28px_rgba(15,47,44,0.6)] sm:flex-row sm:p-4">
        <Link
          href={`/product/${product.slug}`}
          className="relative block h-44 w-full shrink-0 overflow-hidden rounded-xl bg-sand-100 sm:h-36 sm:w-44"
        >
          {product.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.image}
              alt={product.name}
              loading={priority ? "eager" : "lazy"}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          )}
          <span className="absolute right-2 top-2 flex flex-col items-end gap-1">
            <DiscountBadge price={product.price} oldPrice={product.oldPrice} />
          </span>
        </Link>
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="text-[11px] font-semibold text-brand-500">
            {product.brand}
            {product.categoryName ? ` · ${product.categoryName}` : ""}
          </p>
          <Link
            href={`/product/${product.slug}`}
            className="mt-1 line-clamp-2 text-[15px] font-bold text-ink hover:text-brand-700"
          >
            {product.name}
          </Link>
          {product.shortDescription && (
            <p className="mt-2 line-clamp-2 text-xs leading-6 text-ink-soft">
              {product.shortDescription}
            </p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Rating value={product.rating} count={product.reviewCount} />
            {product.energyLabel && (
              <span className="chip bg-emerald-50 text-emerald-700">
                <LeafIcon className="h-3 w-3" />
                رده انرژی {product.energyLabel}
              </span>
            )}
            {product.warranty && (
              <span className="chip bg-sand-100 text-ink-soft">
                {product.warranty}
              </span>
            )}
          </div>
          <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-4">
            <PriceRow price={product.price} oldPrice={product.oldPrice} />
            <button
              type="button"
              disabled={soldOut}
              onClick={() => addToCart(mini, 1, product.stock)}
              className="btn btn-primary px-4 py-2.5 text-sm"
            >
              <CartIcon className="h-4 w-4" />
              {soldOut ? "ناموجود" : "افزودن به سبد"}
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="card-soft group relative flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-[0_24px_48px_-30px_rgba(15,47,44,0.65)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-sand-100">
        <Link href={`/product/${product.slug}`} aria-label={product.name}>
          {product.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.image}
              alt={product.name}
              loading={priority ? "eager" : "lazy"}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.06]"
            />
          )}
        </Link>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-950/35 via-transparent to-transparent opacity-70" />

        <div className="absolute right-2.5 top-2.5 flex flex-col items-start gap-1.5">
          {soldOut ? (
            <span className="chip bg-ink/85 text-sand-100">ناموجود</span>
          ) : null}
          <DiscountBadge price={product.price} oldPrice={product.oldPrice} />
          {product.isNew && (
            <span className="chip bg-emerald-500/95 text-white">جدید</span>
          )}
          {product.bestSeller && (
            <span className="chip bg-brand-700/95 text-sand-50">پرفروش</span>
          )}
        </div>

        <div className="absolute left-2.5 top-2.5 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => toggleWishlist(product)}
            aria-label="افزودن به علاقه‌مندی"
            className={cn(
              "grid h-8 w-8 place-items-center rounded-full bg-white/90 shadow-sm ring-1 ring-sand-200 transition",
              wished
                ? "text-rose-500 ring-rose-200"
                : "text-ink-soft hover:text-rose-500",
            )}
          >
            <HeartIcon className="h-4 w-4" filled={wished} />
          </button>
          <button
            type="button"
            onClick={() => toggleCompare(product)}
            aria-label="مقایسه"
            className={cn(
              "grid h-8 w-8 place-items-center rounded-full bg-white/90 shadow-sm ring-1 ring-sand-200 transition",
              compared
                ? "text-brand-600 ring-brand-200"
                : "text-ink-soft hover:text-brand-600",
            )}
          >
            <CompareIcon className="h-4 w-4" />
          </button>
        </div>

        {!soldOut && product.stock < 8 && (
          <span className="absolute bottom-2.5 right-2.5 chip bg-white/95 text-accent-700 ring-1 ring-accent-200">
            تنها {formatNumber(product.stock)} عدد در انبار
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3.5">
        <p className="text-[11px] font-semibold text-brand-500">{product.brand}</p>
        <Link
          href={`/product/${product.slug}`}
          className="mt-1 line-clamp-2 min-h-[2.6rem] text-[13.5px] font-bold leading-6 text-ink transition group-hover:text-brand-700"
        >
          {product.name}
        </Link>

        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <Rating value={product.rating} />
          {product.energyLabel && (
            <span className="chip bg-emerald-50 text-emerald-700">
              <LeafIcon className="h-3 w-3" />
              {product.energyLabel}
            </span>
          )}
        </div>

        <div className="mt-3 flex items-end justify-between gap-2 border-t border-dashed border-sand-200 pt-3">
          <button
            type="button"
            disabled={soldOut}
            onClick={() => addToCart(mini, 1, product.stock)}
            className={cn(
              "btn px-3 py-2 text-xs",
              soldOut ? "btn-ghost" : "btn-primary",
            )}
          >
            <CartIcon className="h-4 w-4" />
            {soldOut ? "ناموجود" : "خرید"}
          </button>
          <PriceRow price={product.price} oldPrice={product.oldPrice} size="sm" />
        </div>
      </div>
    </article>
  );
}
