"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import type { ProductData } from "@/data/catalog-data";
import { useShop } from "@/components/shop-provider";
import { ProductCard } from "@/components/product-card";

export function WishlistView({ products }: { products: ProductData[] }) {
  const { wishlist, hydrated } = useShop();
  const list = products.filter((p) => wishlist.includes(p.slug));

  return (
    <div className="mx-auto max-w-[1360px] px-5 py-16 md:px-10 md:py-24">
      <div className="mb-12 border-b border-ink pb-8">
        <p className="text-xs font-bold text-clay">گنجینه شخصی من</p>
        <h1 className="mt-2 font-serif text-5xl font-bold">علاقه‌مندی‌ها</h1>
        <p className="mt-3 text-sm text-ink-soft">
          کالاهایی که نگه داشته‌اید تا در سفره‌ی بعدی یا به‌عنوان هدیه کنارتان باشند.
        </p>
      </div>

      {!hydrated ? (
        <p className="py-16 text-center font-serif text-2xl text-ink-soft">در حال خواندن فهرست شما...</p>
      ) : list.length === 0 ? (
        <div className="border border-ink bg-paper-2 p-14 text-center hard-shadow-sm">
          <Heart className="mx-auto h-14 w-14 text-clay" strokeWidth={1.2} />
          <h2 className="mt-5 font-serif text-3xl font-bold">هنوز چیزی علامت نزده‌اید</h2>
          <p className="mt-3 text-sm text-ink-soft">
            روی آیکون قلبِ هر محصول بزنید تا در این صفحه ذخیره شود و هر زمان برگردید آن را بیابید.
          </p>
          <Link
            href="/shop"
            className="mt-8 inline-block border border-ink bg-clay px-8 py-3.5 text-sm font-bold text-paper"
          >
            رفتن به فروشگاه
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
