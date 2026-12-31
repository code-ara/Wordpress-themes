import Link from "next/link";
import type { ProductRow } from "@/lib/data";
import { discountPercent, effectivePrice, formatNumber, toFa } from "@/lib/format";
import { sized } from "@/lib/images";

export function ProductCard({ product, eager = false }: { product: ProductRow; eager?: boolean }) {
  const off = discountPercent(product.price, product.salePrice);
  const soldOut = product.stock <= 0;
  const [first, second] = product.images;

  return (
    <article className="group relative">
      <Link href={`/product/${product.slug}`} className="block">
        <div className="relative aspect-[3/4] overflow-hidden bg-line/60">
          {first && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={sized(first, 600, 800)}
              alt={product.name}
              loading={eager ? "eager" : "lazy"}
              decoding="async"
              className={`h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.035] ${
                soldOut ? "opacity-60 grayscale" : ""
              }`}
            />
          )}
          {second && !soldOut && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={sized(second, 600, 800)}
              alt=""
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
          )}
          <div className="absolute top-0 right-0 flex flex-col items-start">
            {soldOut ? (
              <span className="bg-ink px-2.5 py-1 text-xs font-semibold text-chalk">ناموجود</span>
            ) : (
              off > 0 && (
                <span className="bg-tape px-2.5 py-1 text-xs font-bold text-ink">{toFa(off)}٪ تخفیف</span>
              )
            )}
          </div>
        </div>

        <div className="pt-3.5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[12.5px] text-muted">{product.categoryName}</p>
            {product.colors.length > 1 && (
              <div className="flex items-center gap-1" aria-label={`${toFa(product.colors.length)} رنگ`}>
                {product.colors.slice(0, 4).map((c) => (
                  <span
                    key={c.name}
                    title={c.name}
                    className="h-3 w-3 rounded-full border border-ink/15"
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            )}
          </div>
          <h3 className="mt-1 text-[15px] leading-6 font-medium text-ink decoration-ink/30 underline-offset-4 group-hover:underline">
            {product.name}
          </h3>
          <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 text-[15px]">
            <span className={`font-bold ${off > 0 ? "text-wine" : "text-ink"}`}>
              {formatNumber(effectivePrice(product))}
              <span className="ms-1 text-xs font-normal text-muted">تومان</span>
            </span>
            {off > 0 && <s className="text-[13px] text-muted">{formatNumber(product.price)}</s>}
          </p>
        </div>
      </Link>
    </article>
  );
}

export function ProductGrid({ products, eagerCount = 0 }: { products: ProductRow[]; eagerCount?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-4 lg:gap-y-12">
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} eager={i < eagerCount} />
      ))}
    </div>
  );
}
