"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { ArrowLeft, HeartIcon } from "@/components/Icons";
import { ProductCard } from "@/components/ProductCard";
import { useCart } from "@/components/CartContext";
import type { ProductData } from "@/lib/types";

export default function WishlistPage() {
  const { wishlist, hydrated } = useCart();
  const [products, setProducts] = useState<ProductData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!hydrated) return;
    if (wishlist.length === 0) {
      setProducts([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    fetch("/api/products/by-slugs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slugs: wishlist }),
    })
      .then((res) => res.json())
      .then((data) => setProducts(data.items ?? []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [wishlist, hydrated]);

  return (
    <div className="container-x py-10">
      <nav className="flex items-center gap-2 text-[12px] text-plum-500">
        <Link href="/" className="hover:text-brand-600">
          خانه
        </Link>
        <ArrowLeft className="size-3.5 opacity-40" />
        <span className="font-bold text-plum-800">علاقه‌مندی‌ها</span>
      </nav>

      <header className="mt-4 flex flex-wrap items-end justify-between gap-3 border-b border-plum-100 pb-6">
        <div>
          <h1 className="flex items-center gap-2.5 text-[clamp(1.4rem,3vw,2rem)] font-black text-plum-950">
            <HeartIcon className="size-7 text-brand-500" filled />
            لیست علاقه‌مندی‌های من
          </h1>
          <p className="mt-1.5 text-[13px] text-plum-500">
            محصولاتی که قلب زده‌اید اینجا ذخیره می‌شوند تا بعداً راحت پیدایشان کنید.
          </p>
        </div>
        <Link href="/shop" className="btn btn-ghost h-11 px-5 text-[13px]">
          افزودن محصول جدید
        </Link>
      </header>

      {loading ? (
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="animate-shimmer h-80 rounded-[1.25rem] bg-gradient-to-l from-cream-200 via-white to-cream-200"
            />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="card mx-auto mt-10 flex max-w-lg flex-col items-center gap-4 px-6 py-14 text-center">
          <span className="grid size-20 place-items-center rounded-full bg-brand-50 text-brand-400">
            <HeartIcon className="size-9" />
          </span>
          <div>
            <h2 className="text-lg font-black text-plum-950">لیست شما خالی است</h2>
            <p className="mt-2 text-[13px] leading-7 text-plum-500">
              روی آیکون قلب هر محصول بزنید تا اینجا ذخیره شود.
            </p>
          </div>
          <Link href="/shop" className="btn btn-primary h-12 px-7 text-sm">
            دیدن محصولات فروشگاه
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
