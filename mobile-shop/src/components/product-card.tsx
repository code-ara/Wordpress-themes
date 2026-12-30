import Image from "next/image";
import Link from "next/link";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { RatingStars } from "@/components/rating-stars";
import type { Product } from "@/db/schema";
import { discountPercent, faDigits, formatToman } from "@/lib/format";

export function ProductCard({ product }: { product: Product }) {
  const price = product.salePrice ?? product.price;
  const off = discountPercent(product.price, product.salePrice);
  const lowStock = product.stock > 0 && product.stock <= 5;

  return (
    <article className="card-hover group flex flex-col overflow-hidden rounded-3xl border border-ink-100 bg-white">
      <Link href={`/products/${product.slug}`} className="relative block">
        <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-ink-50 to-white">
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-contain p-4 transition duration-500 group-hover:scale-105"
          />
        </div>
        <div className="absolute start-3 top-3 flex flex-col gap-1.5">
          {product.badge && (
            <span className="rounded-full bg-ink-900 px-2.5 py-1 text-[10px] font-bold text-white">
              {product.badge}
            </span>
          )}
          {off > 0 && (
            <span className="rounded-full bg-rose-500 px-2.5 py-1 text-[10px] font-bold text-white">
              ٪{faDigits(off)} تخفیف
            </span>
          )}
        </div>
        {product.stock <= 0 && (
          <span className="absolute inset-x-0 bottom-0 bg-ink-900/80 py-1.5 text-center text-[11px] font-semibold text-white">
            موجود نیست
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between">
          <span className="rounded-lg bg-brand-50 px-2 py-0.5 text-[10px] font-bold text-brand-700">
            {product.brand}
          </span>
          <RatingStars rating={product.rating} reviewCount={product.reviewCount} />
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="line-clamp-2 min-h-[2.75rem] text-sm font-semibold leading-6 text-ink-900 transition hover:text-brand-600"
        >
          {product.name}
        </Link>

        <p className="line-clamp-2 text-[11px] leading-5 text-ink-600/60">
          {product.shortDescription}
        </p>

        <div className="mt-auto space-y-3 pt-2">
          <div className="flex items-end justify-between gap-2">
            <div>
              {off > 0 && (
                <span className="block text-[11px] text-ink-600/40 line-through">
                  {formatToman(product.price)}
                </span>
              )}
              <span className="text-sm font-extrabold text-ink-900">{formatToman(price)}</span>
            </div>
            {lowStock ? (
              <span className="rounded-lg bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                تنها {faDigits(product.stock)} عدد
              </span>
            ) : product.stock > 0 ? (
              <span className="rounded-lg bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                موجود
              </span>
            ) : null}
          </div>

          <AddToCartButton
            product={{
              id: product.id,
              slug: product.slug,
              name: product.name,
              brand: product.brand,
              imageUrl: product.imageUrl,
              price,
              stock: product.stock,
            }}
            className="w-full"
          />
        </div>
      </div>
    </article>
  );
}
