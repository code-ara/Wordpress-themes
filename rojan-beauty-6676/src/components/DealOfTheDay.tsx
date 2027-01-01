"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { useCart } from "@/components/CartContext";
import { CartIcon, ClockIcon, SparkleIcon } from "@/components/Icons";
import { Rating } from "@/components/Rating";
import type { ProductData } from "@/lib/types";
import { discountPercent, formatPrice, formatToman } from "@/lib/utils";

function useCountdown(target: Date) {
  // The countdown must render the same markup on the prerendered page and in the
  // browser (otherwise React reports a hydration mismatch), so the clock starts
  // after mount and the placeholder is a neutral 00:00:00.
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return useMemo(() => {
    const diff = now === null ? 0 : Math.max(0, target.getTime() - now);
    const hours = Math.floor(diff / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    return { hours, minutes, seconds };
  }, [now, target]);
}

function TimeBox({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <span className="grid min-w-14 place-items-center rounded-2xl bg-white/10 px-2 py-2 text-xl font-black text-white tabular-nums">
        {value.toLocaleString("fa-IR", { minimumIntegerDigits: 2 })}
      </span>
      <span className="mt-1 text-[10px] font-semibold text-cream-100/60">{label}</span>
    </div>
  );
}

export function DealOfTheDay({ product }: { product: ProductData }) {
  const target = useMemo(() => {
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    return end;
  }, []);

  const { hours, minutes, seconds } = useCountdown(target);
  const { addItem, openCart, toast } = useCart();
  const off = discountPercent(product.price, product.oldPrice);
  const avg = product.reviewCount ? product.rating / 10 : 0;
  const soldRatio = Math.min(
    96,
    Math.round((product.sold / Math.max(product.sold + product.stock, 1)) * 100),
  );

  return (
    <section className="container-x py-6">
      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-l from-plum-950 via-plum-900 to-brand-900 shadow-lift">
        <div
          aria-hidden
          className="pointer-events-none absolute -left-20 -top-24 size-72 rounded-full bg-brand-500/25 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 right-10 size-80 rounded-full bg-gold-500/15 blur-3xl"
        />

        <div className="relative grid items-center gap-8 p-6 md:p-10 lg:grid-cols-2">
          <div>
            <span className="chip gap-1.5 bg-brand-500/20 text-brand-200 ring-1 ring-brand-400/30">
              <SparkleIcon className="size-3.5" />
              پیشنهاد شگفت‌انگیز امروز
            </span>

            <h2 className="mt-4 text-[clamp(1.5rem,3.4vw,2.3rem)] font-black leading-tight text-white">
              {product.name}
            </h2>
            <p className="mt-1 text-[13px] font-bold text-brand-200">{product.brand}</p>
            <p className="mt-4 max-w-md text-[13.5px] leading-7 text-cream-100/70">
              {product.shortDescription}
            </p>

            <div className="mt-5 flex items-center gap-4">
              <Rating value={avg} count={product.reviewCount} showValue size="md" />
            </div>

            <div className="mt-6 flex flex-wrap items-end gap-4">
              <div>
                {product.oldPrice && (
                  <p className="text-[13px] text-cream-100/40 line-through">
                    {formatToman(product.oldPrice)}
                  </p>
                )}
                <p className="text-3xl font-black text-white">
                  {formatPrice(product.price)}
                  <span className="ms-1.5 text-sm font-bold text-cream-100/60">تومان</span>
                </p>
              </div>
              {off > 0 && (
                <span className="chip bg-brand-500 px-3 py-1.5 text-[13px] font-black text-white">
                  {off.toLocaleString("fa-IR")}٪ تخفیف
                </span>
              )}
            </div>

            <div className="mt-6">
              <div className="h-2 overflow-hidden rounded-full bg-white/12">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-gold-400 to-brand-400"
                  style={{ width: `${soldRatio}%` }}
                />
              </div>
              <p className="mt-2 text-[11.5px] font-semibold text-cream-100/60">
                تاکنون {product.sold.toLocaleString("fa-IR")} عدد فروخته شده — تنها{" "}
                {product.stock.toLocaleString("fa-IR")} عدد باقی مانده
              </p>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => {
                  addItem({
                    productId: product.id,
                    slug: product.slug,
                    name: product.name,
                    brand: product.brand,
                    price: product.price,
                    image: product.images[0] ?? "",
                    maxStock: product.stock,
                    shade: product.shades?.[0]?.name,
                  });
                  toast("به سبد خرید اضافه شد");
                  openCart();
                }}
                className="btn btn-primary h-12 px-6 text-sm"
              >
                <CartIcon className="size-4.5" />
                افزودن به سبد خرید
              </button>
              <Link
                href={`/product/${product.slug}`}
                className="btn h-12 border border-white/20 bg-white/5 px-6 text-sm text-white transition hover:bg-white/12"
              >
                جزئیات محصول
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="relative mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-[2rem] ring-1 ring-white/15">
              <Image
                src={product.images[0] ?? ""}
                alt={product.name}
                fill
                sizes="(max-width: 1024px) 90vw, 420px"
                className="object-cover"
              />
            </div>

            <div className="absolute -bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-plum-950/85 px-3 py-2 backdrop-blur">
              <ClockIcon className="size-4 text-gold-400" />
              <div className="flex items-center gap-1.5">
                <TimeBox value={hours} label="ساعت" />
                <span className="pb-4 text-lg font-black text-white">:</span>
                <TimeBox value={minutes} label="دقیقه" />
                <span className="pb-4 text-lg font-black text-white">:</span>
                <TimeBox value={seconds} label="ثانیه" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
