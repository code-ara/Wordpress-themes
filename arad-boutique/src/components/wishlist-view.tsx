"use client";

import Link from "next/link";
import { Heart, Trash2 } from "lucide-react";
import { asset } from "@/lib/format";
import { useStore } from "./store-context";
import { Price } from "./ui";

export function WishlistView() {
  const { wishlist, toggleWishlist, hydrated } = useStore();

  if (!hydrated) {
    return (
      <div className="container-x py-16">
        <div className="h-64 animate-pulse rounded-2xl bg-stone-100" />
      </div>
    );
  }

  if (!wishlist.length) {
    return (
      <div className="container-x py-16">
        <div className="mx-auto flex max-w-lg flex-col items-center rounded-2xl border border-stone-200 bg-white p-10 text-center">
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-cream">
            <Heart size={40} className="text-brand-500" />
          </div>
          <h2 className="mt-6 text-xl font-bold">لیست علاقه‌مندی‌های شما خالی است.</h2>
          <p className="mt-2 text-sm text-stone-500">با زدن آیکون قلب روی محصولات، آن‌ها را برای بعد ذخیره کنید.</p>
          <Link href="/shop" className="btn btn-dark mt-8 px-8">
            گشت‌وگذار در فروشگاه
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-x py-12">
      <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
        {wishlist.map((w) => (
          <div key={w.id} className="group">
            <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-stone-100">
              <Link href={`/product/${w.slug}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={asset(w.image)} alt={w.name} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
              </Link>
              <button
                onClick={() => toggleWishlist(w)}
                className="absolute end-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-red-600 shadow-sm"
                aria-label="حذف از علاقه‌مندی‌ها"
              >
                <Trash2 size={16} />
              </button>
            </div>
            <h3 className="mt-4 line-clamp-1 text-[15px] font-semibold">
              <Link href={`/product/${w.slug}`} className="hover:text-brand-600">
                {w.name}
              </Link>
            </h3>
            <div className="mt-2">
              <Price price={w.price} salePrice={w.salePrice} />
            </div>
            <Link href={`/product/${w.slug}`} className="btn btn-outline mt-3 w-full py-2.5">
              مشاهده و خرید
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
