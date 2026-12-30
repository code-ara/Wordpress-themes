"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { useCart } from "@/components/CartContext";
import { CartIcon, HeartIcon, SparkleIcon } from "@/components/Icons";
import { Rating } from "@/components/Rating";
import type { ProductData } from "@/lib/types";
import { discountPercent, formatPrice } from "@/lib/utils";

export function ProductCard({
  product,
  variant = "grid",
  priority = false,
}: {
  product: ProductData;
  variant?: "grid" | "row";
  priority?: boolean;
}) {
  const { addItem, openCart, toast, toggleWishlist, isWishlisted } = useCart();
  const [hover, setHover] = useState(false);

  const off = discountPercent(product.price, product.oldPrice);
  const soldOut = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock < 10;
  const liked = isWishlisted(product.slug);
  const avg = product.reviewCount ? product.rating / 10 : 0;
  const secondImage = product.images[1] ?? product.images[0];

  const quickAdd = () => {
    if (soldOut) {
      toast("این محصول فعلاً ناموجود است.", "error");
      return;
    }
    if (product.shades?.length) {
      toast("برای انتخاب رنگ، وارد صفحه محصول شوید.", "error");
      return;
    }
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      brand: product.brand,
      price: product.price,
      image: product.images[0] ?? "",
      maxStock: product.stock,
    });
    toast("به سبد خرید اضافه شد");
    openCart();
  };

  const badges = (
    <div className="absolute right-3 top-3 z-10 flex flex-col items-start gap-1.5">
      {off > 0 && (
        <span className="chip bg-brand-600 text-white shadow-soft">
          {off.toLocaleString("fa-IR")}٪ تخفیف
        </span>
      )}
      {product.isNew && <span className="chip bg-emerald-500 text-white">جدید</span>}
      {product.isBestseller && (
        <span className="chip bg-plum-900 text-cream-100">
          <SparkleIcon className="size-3" />
          پرفروش
        </span>
      )}
      {soldOut && <span className="chip bg-stone-500 text-white">ناموجود</span>}
    </div>
  );

  const wishButton = (
    <button
      type="button"
      aria-label="افزودن به علاقه‌مندی"
      onClick={(event) => {
        event.preventDefault();
        toggleWishlist(product.slug);
      }}
      className={`btn size-9 border backdrop-blur transition ${
        liked
          ? "border-brand-300 bg-brand-500 text-white"
          : "border-plum-200/70 bg-white/85 text-plum-500 hover:text-brand-600"
      }`}
    >
      <HeartIcon className="size-4.5" filled={liked} />
    </button>
  );

  if (variant === "row") {
    return (
      <article className="card group flex gap-4 overflow-hidden p-3 transition hover:shadow-lift sm:p-4">
        <Link href={`/product/${product.slug}`} className="relative w-32 shrink-0 sm:w-44">
          <Image
            src={product.images[0] ?? ""}
            alt={product.name}
            width={400}
            height={400}
            priority={priority}
            className="aspect-square w-full rounded-2xl object-cover"
          />
        </Link>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11.5px] font-bold text-brand-600">{product.brand}</p>
              <Link
                href={`/product/${product.slug}`}
                className="line-clamp-1 text-[15px] font-extrabold text-plum-950 transition group-hover:text-brand-700"
              >
                {product.name}
              </Link>
              <p className="mt-1 line-clamp-2 text-[12.5px] leading-6 text-plum-500">
                {product.shortDescription}
              </p>
            </div>
            {wishButton}
          </div>

          <div className="mt-2 flex items-center gap-3">
            <Rating value={avg} count={product.reviewCount} />
            <span className="text-[11px] text-plum-400">
              {product.sold.toLocaleString("fa-IR")} فروش
            </span>
          </div>

          <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
            <div>
              {product.oldPrice && (
                <p className="text-[12px] text-plum-300 line-through">
                  {formatPrice(product.oldPrice)}
                </p>
              )}
              <p className="text-[16px] font-extrabold text-plum-950">
                {formatPrice(product.price)}
                <span className="ms-1 text-[11px] font-semibold text-plum-400">تومان</span>
              </p>
            </div>
            <button
              type="button"
              onClick={quickAdd}
              disabled={soldOut}
              className="btn btn-primary h-10 px-5 text-[13px]"
            >
              <CartIcon className="size-4" />
              {soldOut ? "ناموجود" : "افزودن به سبد"}
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className="card group relative flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-lift"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <Link href={`/product/${product.slug}`} className="relative block overflow-hidden bg-cream-100">
        <Image
          src={product.images[0] ?? ""}
          alt={product.name}
          width={700}
          height={700}
          priority={priority}
          className="aspect-square w-full object-cover transition duration-700 group-hover:scale-105"
        />
        {secondImage && (
          <Image
            src={secondImage}
            alt=""
            width={700}
            height={700}
            className={`absolute inset-0 aspect-square w-full object-cover transition duration-500 ${
              hover ? "opacity-100" : "opacity-0"
            }`}
          />
        )}
        {badges}
      </Link>

      <div className="absolute left-3 top-3 z-10 flex flex-col gap-2">
        {wishButton}
      </div>

      <div className="flex flex-1 flex-col p-3.5">
        <p className="text-[11px] font-bold tracking-wide text-brand-600">{product.brand}</p>
        <Link
          href={`/product/${product.slug}`}
          className="mt-1 line-clamp-2 min-h-[2.6rem] text-[13.5px] font-bold leading-6 text-plum-900 transition group-hover:text-brand-700"
        >
          {product.name}
        </Link>

        <div className="mt-2 flex items-center justify-between">
          <Rating value={avg} count={product.reviewCount} />
          {lowStock && (
            <span className="text-[10.5px] font-bold text-amber-600">
              تنها {product.stock.toLocaleString("fa-IR")} عدد
            </span>
          )}
        </div>

        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div>
            {product.oldPrice && (
              <p className="text-[11.5px] text-plum-300 line-through">
                {formatPrice(product.oldPrice)}
              </p>
            )}
            <p className="text-[15px] font-extrabold text-plum-950">
              {formatPrice(product.price)}
              <span className="ms-1 text-[10.5px] font-semibold text-plum-400">تومان</span>
            </p>
          </div>

          <button
            type="button"
            onClick={quickAdd}
            disabled={soldOut}
            aria-label="افزودن به سبد خرید"
            className="btn btn-dark size-10 rounded-2xl text-white transition hover:bg-brand-600"
          >
            <CartIcon className="size-4.5" />
          </button>
        </div>
      </div>
    </article>
  );
}
