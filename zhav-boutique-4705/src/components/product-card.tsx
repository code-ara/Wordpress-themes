"use client";

import Link from "next/link";
import { IconBag, IconHeart } from "@/components/icons";
import { Price } from "@/components/price";
import { Stars } from "@/components/stars";
import { useCart } from "@/lib/cart";
import type { ProductCardData } from "@/lib/types";
import { discountPercent, effectivePrice, faNum } from "@/lib/utils";

export function ProductCard({ product }: { product: ProductCardData }) {
  const { add, wishlist, toggleWishlist } = useCart();
  const wished = wishlist.includes(product.id);
  const out = product.stock <= 0;

  const addToCart = () => {
    if (out) return;
    add({
      id: product.id,
      slug: product.slug,
      name: product.name,
      image: product.image,
      price: effectivePrice(product),
      stock: product.stock,
    });
  };

  return (
    <div className="group card overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-ink-900/10">
      <div className="relative overflow-hidden bg-cream-100">
        <Link href={`/product/${product.slug}`} aria-label={product.name}>
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="aspect-[4/5] w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </Link>

        <div className="absolute top-3 start-3 flex flex-col items-start gap-1.5">
          {product.salePrice !== null && (
            <span className="badge-sale">{faNum(discountPercent(product.price, product.salePrice))}٪ تخفیف</span>
          )}
          {product.isNew && <span className="badge-new">جدید</span>}
        </div>

        <button
          type="button"
          aria-label="افزودن به علاقه‌مندی‌ها"
          onClick={() => toggleWishlist(product.id, product.name)}
          className={`absolute top-3 end-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur transition-all hover:scale-110 ${
            wished ? "text-blush-600" : "text-ink-400 hover:text-blush-600"
          }`}
        >
          <IconHeart className={`h-4.5 w-4.5 ${wished ? "animate-pop" : ""}`} filled={wished} />
        </button>

        {out && (
          <div className="absolute inset-0 flex items-center justify-center bg-cream-50/70 backdrop-blur-[2px]">
            <span className="rounded-full bg-ink-900 px-4 py-2 text-sm font-bold text-cream-50">
              ناموجود
            </span>
          </div>
        )}

        {!out && (
          <div className="absolute inset-x-3 bottom-3 hidden translate-y-3 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 sm:block">
            <button type="button" onClick={addToCart} className="btn-dark w-full py-2.5">
              <IconBag className="h-4 w-4" />
              افزودن به سبد خرید
            </button>
          </div>
        )}
      </div>

      <div className="p-4">
        {product.categoryName && (
          <Link
            href={`/shop?cat=${product.categorySlug}`}
            className="text-xs font-medium text-ink-400 transition-colors hover:text-blush-600"
          >
            {product.categoryName}
          </Link>
        )}
        <Link href={`/product/${product.slug}`}>
          <h3 className="mt-1 line-clamp-1 font-bold text-ink-900 transition-colors group-hover:text-blush-700">
            {product.name}
          </h3>
        </Link>
        <div className="mt-1.5">
          <Stars rating={product.rating} reviews={product.reviews} />
        </div>
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <Price price={product.price} salePrice={product.salePrice} />
          {!out && (
            <button
              type="button"
              aria-label="افزودن به سبد خرید"
              onClick={addToCart}
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-ink-900 text-cream-50 transition-all hover:bg-blush-600 active:scale-90 sm:hidden"
            >
              <IconBag className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}