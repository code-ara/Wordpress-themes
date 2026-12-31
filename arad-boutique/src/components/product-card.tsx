"use client";

import Link from "next/link";
import { Eye, Heart, ShoppingBag } from "lucide-react";
import { asset, discountPercent, effectivePrice, toFaDigits } from "@/lib/format";
import type { CardProduct } from "@/lib/types";
import { useStore } from "./store-context";
import { ColorDot, Price, Stars } from "./ui";

export function ProductCard({ product }: { product: CardProduct }) {
  const { toggleWishlist, isWished, addItem, hydrated } = useStore();
  const wished = hydrated && isWished(product.id);
  const off = discountPercent(product.price, product.salePrice);
  const outOfStock = product.stock <= 0;
  const simple = product.sizes.length === 0 && product.colors.length <= 1;
  const href = `/product/${product.slug}`;

  const quickAdd = () => {
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        image: asset(product.image),
        price: effectivePrice(product),
        regularPrice: product.price,
        size: "",
        color: product.colors[0]?.name ?? "",
        stock: product.stock,
      },
      1,
    );
  };

  return (
    <div className="group relative">
      <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-stone-100">
        <Link href={href} aria-label={product.name}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={asset(product.image)}
            alt={product.name}
            loading="lazy"
            className={`absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105 ${
              outOfStock ? "opacity-70 grayscale-[40%]" : ""
            }`}
          />
          {product.image2 && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={asset(product.image2)}
              alt=""
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-700 group-hover:scale-105 group-hover:opacity-100"
            />
          )}
        </Link>

        <div className="pointer-events-none absolute start-3 top-3 flex flex-col items-start gap-1.5">
          {off > 0 && !outOfStock && (
            <span className="rounded-md bg-red-600 px-2 py-1 text-[11px] font-bold leading-none text-white">
              {toFaDigits(off)}٪-
            </span>
          )}
          {product.isNew && !outOfStock && (
            <span className="rounded-md bg-ink px-2 py-1 text-[11px] font-bold leading-none text-white">جدید</span>
          )}
          {outOfStock && (
            <span className="rounded-md bg-stone-600 px-2 py-1 text-[11px] font-bold leading-none text-white">ناموجود</span>
          )}
        </div>

        <button
          onClick={() =>
            toggleWishlist({
              id: product.id,
              slug: product.slug,
              name: product.name,
              image: product.image,
              price: product.price,
              salePrice: product.salePrice,
            })
          }
          className={`absolute end-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm transition hover:scale-110 ${
            wished ? "text-red-600" : "text-ink"
          }`}
          aria-label={wished ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
        >
          <Heart size={17} className={wished ? "fill-red-600" : ""} />
        </button>

        <div className="absolute inset-x-3 bottom-3 hidden translate-y-3 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 lg:block">
          {outOfStock ? (
            <Link href={href} className="btn w-full bg-white/95 py-2.5 text-ink hover:bg-white">
              <Eye size={16} />
              مشاهده محصول
            </Link>
          ) : simple ? (
            <button onClick={quickAdd} className="btn btn-dark w-full py-2.5">
              <ShoppingBag size={16} />
              افزودن به سبد خرید
            </button>
          ) : (
            <Link href={href} className="btn btn-dark w-full py-2.5">
              <ShoppingBag size={16} />
              انتخاب گزینه‌ها
            </Link>
          )}
        </div>
      </div>

      <div className="pt-4">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-xs text-stone-500">{product.categoryName ?? "بدون دسته"}</p>
          {product.ratingCount > 0 && <Stars rating={product.ratingAvg} size={12} />}
        </div>
        <h3 className="mt-1.5 line-clamp-1 text-[15px] font-semibold">
          <Link href={href} className="transition hover:text-brand-600">
            {product.name}
          </Link>
        </h3>
        <div className="mt-2 flex items-center justify-between gap-2">
          <Price price={product.price} salePrice={product.salePrice} />
          {product.colors.length > 1 && (
            <div className="flex items-center gap-1">
              {product.colors.slice(0, 4).map((c) => (
                <ColorDot key={c.name} hex={c.hex} title={c.name} size={12} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function ProductGrid({ products, cols = 4 }: { products: CardProduct[]; cols?: 3 | 4 }) {
  return (
    <div
      className={`grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 ${cols === 4 ? "md:grid-cols-3 lg:grid-cols-4" : "md:grid-cols-3"}`}
    >
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
