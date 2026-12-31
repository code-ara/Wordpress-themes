"use client";

import Link from "next/link";
import { useStore } from "@/components/store";
import { HeartIcon, CartIcon } from "@/components/icons";
import { ProductCard } from "@/components/ProductCard";
import { EmptyState } from "@/components/ui";
import { formatToman } from "@/lib/format";

export default function WishlistPage() {
  const { wishlist, addToCart } = useStore();

  const total = wishlist.reduce((s, w) => s + w.price, 0);
  const available = wishlist.filter((w) => w.stock > 0);

  return (
    <div className="container-x py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-ink md:text-2xl">علاقه‌مندی‌های من</h1>
          <p className="mt-1.5 text-[12.5px] text-ink-soft">
            {wishlist.length > 0
              ? `${wishlist.length.toLocaleString("fa-IR")} کالا ذخیره شده · ارزش تقریبی ${formatToman(total)}`
              : "کالاهایی که بعداً می‌خواهید بخرید را اینجا نگه دارید."}
          </p>
        </div>
        {available.length > 0 && (
          <button
            type="button"
            onClick={() => available.forEach((w) => addToCart(w, 1, w.stock))}
            className="btn btn-primary h-11 gap-2 px-5 text-[13px]"
          >
            <CartIcon className="h-4 w-4" />
            افزودن همه کالاهای موجود به سبد
          </button>
        )}
      </div>

      {wishlist.length === 0 ? (
        <EmptyState
          title="لیست علاقه‌مندی خالی است"
          description="روی آیکون قلب در کارت هر محصول بزنید تا اینجا ذخیره شود."
          icon={<HeartIcon className="h-8 w-8" />}
          action={
            <Link href="/products" className="btn btn-primary mt-2 px-5 py-2.5 text-sm">
              مشاهده محصولات
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {wishlist.map((w) => (
            <ProductCard key={w.id} product={w} />
          ))}
        </div>
      )}
    </div>
  );
}
