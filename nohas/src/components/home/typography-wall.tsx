"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import type { ProductData } from "@/data/catalog-data";
import { priceFa } from "@/lib/format";
import { prefersReducedMotion } from "@/components/shop-provider";

function MiniCard({
  product,
  tilt,
  speed,
  className = "",
}: {
  product: ProductData;
  tilt: string;
  speed: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let raf = 0;
    const update = () => {
      const el = ref.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const centerOffset = rect.top + rect.height / 2 - window.innerHeight / 2;
        const shift = Math.max(-70, Math.min(70, -centerOffset * speed));
        el.style.setProperty("--parallax-y", `${shift.toFixed(1)}px`);
      }
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [speed]);

  return (
    <div
      ref={ref}
      className={`inline-block align-middle ${className}`}
      style={{ transform: "translateY(var(--parallax-y, 0px))" }}
    >
      <Link
        href={`/product/${product.slug}`}
        style={{ "--tilt": tilt } as React.CSSProperties}
        className="animate-float-soft group block w-44 border border-ink bg-paper p-2.5 text-ink hard-shadow-clay transition-transform sm:w-56 md:w-64"
      >
        <div className="overflow-hidden border border-ink/40">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
        <p className="mt-2 truncate font-serif text-sm font-bold sm:text-lg">{product.name}</p>
        <p className="mt-0.5 text-[11px] font-bold text-clay sm:text-xs">{priceFa(product.price)} تومان</p>
      </Link>
    </div>
  );
}

export function TypographyWall({ items }: { items: ProductData[] }) {
  const p0 = items[4] ?? items[0]; // سرامیک مریم‌گلی
  const p1 = items[0] ?? items[1]; // سرویس مسی
  const p2 = items.find((i) => i.slug === "chef-knife-ostad") ?? items[0];
  const p3 = items.find((i) => i.slug === "chaykhaneh-nohas") ?? items[0];

  return (
    <section className="relative overflow-hidden border-b border-ink bg-paper-2 py-20 md:py-32">
      <div className="mx-auto max-w-[1400px] px-4 text-center md:px-8">
        <p className="mb-10 text-xs font-bold tracking-[0.3em] text-clay">چهار ماده، یک خاطره</p>

        {/* ردیف اول */}
        <div className="select-none font-serif text-[15vw] leading-[1.06] font-bold text-ink md:text-[9.5rem] lg:text-[11rem]">
          مسِ چکش‌خورده
        </div>

        {/* ردیف دوم + کارت شناور */}
        <div className="my-3 flex flex-wrap items-center justify-center gap-4 md:my-5 md:gap-10">
          <span className="font-serif text-[14vw] leading-[1.05] font-bold text-clay md:text-[8.5rem] lg:text-[10rem]">
            لعابِ
          </span>
          <MiniCard product={p0} tilt="-4deg" speed={0.14} className="-rotate-2 hidden sm:inline-block" />
          <span className="font-serif text-[14vw] leading-[1.05] font-bold text-outline-ink md:text-[8.5rem] lg:text-[10rem]">
            خاک
          </span>
        </div>

        {/* ردیف سوم + کارت شناور */}
        <div className="my-3 flex flex-wrap items-center justify-center gap-4 md:my-5 md:gap-10">
          <span className="font-serif text-[14vw] leading-[1.05] font-bold text-sage-deep md:text-[8.5rem] lg:text-[10rem]">
            بوی چای و
          </span>
          <span className="font-serif text-[14vw] leading-[1.05] font-bold text-ink md:text-[8.5rem] lg:text-[10rem]">
            عصر
          </span>
          <MiniCard product={p3} tilt="4deg" speed={-0.12} className="rotate-3 hidden md:inline-block" />
        </div>

        {/* ردیف چهارم */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-4 md:mt-8 md:gap-10">
          <MiniCard product={p2} tilt="-5deg" speed={0.16} className="rotate-1 hidden lg:inline-block" />
          <span className="font-serif text-[14vw] leading-[1.05] font-bold text-ink md:text-[8.5rem] lg:text-[10rem]">
            دست استاد
          </span>
          <MiniCard product={p1} tilt="3deg" speed={-0.1} className="-rotate-2 sm:inline-block hidden" />
        </div>
      </div>
    </section>
  );
}
