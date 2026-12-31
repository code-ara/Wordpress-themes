"use client";

import Link from "next/link";
import { Heart, Plus, Star } from "lucide-react";
import type { ProductData } from "@/data/catalog-data";
import { discountPercent, faDecimal, faNum, priceFa } from "@/lib/format";
import { useShop } from "@/components/shop-provider";

export function ProductCard({
  product,
  className = "",
}: {
  product: ProductData;
  className?: string;
}) {
  const { addToCart, wishlist, toggleWishlist } = useShop();
  const inWishlist = wishlist.includes(product.slug);
  const defaultColor = product.colors[0];
  const image = defaultColor?.image ?? product.images[0];
  const off = discountPercent(product.price, product.oldPrice);
  const categoryLabel: Record<string, string> = {
    mesi: "ظروف مسی",
    ceramic: "سرامیک و سفال",
    serveware: "سرو و پذیرایی",
    "coffee-tea": "قهوه و چای",
    tools: "چاقو و ابزار",
    wood: "چوب و تخته‌سرو",
  };

  return (
    <article
      className={`group relative flex flex-col border border-ink bg-paper transition-all duration-300 hover:-translate-y-1 hover:hard-shadow ${className}`}
    >
      <div className="relative overflow-hidden border-b border-ink bg-[#EAE2D3]">
        <Link href={`/product/${product.slug}`} className="block aspect-[1/1] w-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover photo-warm transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </Link>

        {/* بج بالای کارت */}
        <div className="pointer-events-none absolute top-3 right-3 flex flex-col items-start gap-1.5">
          {product.badge && (
            <span
              className={`border border-ink px-2.5 py-1 text-[10px] font-bold ${
                off > 0
                  ? "bg-clay text-paper"
                  : product.badge.includes("امضا")
                    ? "bg-ink text-paper"
                    : "bg-paper text-ink"
              }`}
            >
              {product.badge}
            </span>
          )}
          {off > 0 && !product.badge?.includes("٪") && (
            <span className="border border-ink bg-clay px-2.5 py-0.5 text-[10px] font-bold text-paper">
              {faNum(off)}٪ تخفیف
            </span>
          )}
        </div>

        {/* دکمه علاقه‌مندی */}
        <button
          onClick={() => toggleWishlist(product.slug)}
          aria-label={inWishlist ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
          title={inWishlist ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
          className={`absolute top-3 left-3 flex h-9 w-9 items-center justify-center border border-ink transition-colors ${
            inWishlist
              ? "bg-clay text-paper"
              : "bg-paper text-ink hover:bg-clay hover:text-paper"
          }`}
        >
          <Heart className="h-4 w-4" fill={inWishlist ? "currentColor" : "none"} />
        </button>

        {/* دکمه افزودن سریع روی تصویر برای دسکتاپ */}
        <button
          onClick={() =>
            addToCart({
              slug: product.slug,
              name: product.name,
              price: product.price,
              image,
              color: defaultColor?.name,
            })
          }
          className="absolute bottom-3 left-3 flex translate-y-3 items-center gap-1.5 border border-ink bg-ink px-3 py-2 text-xs font-bold text-paper opacity-0 transition-all duration-300 hover:bg-clay group-hover:translate-y-0 group-hover:opacity-100 focus:translate-y-0 focus:opacity-100"
        >
          <Plus className="h-3.5 w-3.5" />
          افزودن سریع
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1.5 flex items-center justify-between text-[11px] text-ink-soft">
          <Link
            href={`/shop?category=${product.categorySlug}`}
            className="hover:text-clay"
          >
            {categoryLabel[product.categorySlug] ?? product.categorySlug}
          </Link>
          <span className="flex items-center gap-1 font-bold text-ink">
            <Star className="h-3 w-3 text-clay" fill="currentColor" />
            {faDecimal(product.rating)}
            <span className="font-normal text-ink-soft">({faNum(product.reviewsCount)})</span>
          </span>
        </div>

        <h3 className="font-serif text-xl font-bold leading-8 text-ink transition-colors group-hover:text-clay">
          <Link href={`/product/${product.slug}`}>{product.name}</Link>
        </h3>
        <p className="mt-1 line-clamp-1 text-xs text-ink-soft">{product.subtitle}</p>

        <div className="mt-auto flex items-end justify-between pt-4">
          <div className="flex flex-col">
            {product.oldPrice && product.oldPrice > product.price && (
              <span className="text-xs text-ink-soft line-through">
                {priceFa(product.oldPrice)}
              </span>
            )}
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-extrabold text-ink">
                {priceFa(product.price)}
              </span>
              <span className="text-[11px] font-medium text-ink-soft">تومان</span>
            </div>
          </div>

          <button
            onClick={() =>
              addToCart({
                slug: product.slug,
                name: product.name,
                price: product.price,
                image,
                color: defaultColor?.name,
              })
            }
            aria-label={`افزودن ${product.name} به سبد خرید`}
            className="flex h-10 w-10 items-center justify-center border border-ink bg-paper text-ink transition-colors hover:bg-clay hover:text-paper sm:h-11 sm:w-11"
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>
      </div>
    </article>
  );
}
