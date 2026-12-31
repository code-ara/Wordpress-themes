"use client";

import { useRef } from "react";
import { ProductCard } from "@/components/ProductCard";
import { ChevronLeft, ChevronRight } from "@/components/icons";
import type { ProductCardData } from "@/lib/types";

export function ProductRail({ products }: { products: ProductCardData[] }) {
  const ref = useRef<HTMLDivElement>(null);

  const scrollBy = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.8, 640), behavior: "smooth" });
  };

  return (
    <div>
      <div className="mb-3 hidden items-center gap-2 md:flex md:justify-end">
        <button
          type="button"
          onClick={() => scrollBy(1)}
          className="grid h-9 w-9 place-items-center rounded-xl bg-white text-brand-700 ring-1 ring-sand-200 transition hover:bg-brand-50"
          aria-label="اسکرول به راست"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => scrollBy(-1)}
          className="grid h-9 w-9 place-items-center rounded-xl bg-white text-brand-700 ring-1 ring-sand-200 transition hover:bg-brand-50"
          aria-label="اسکرول به چپ"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      </div>
      <div
        ref={ref}
        className="hide-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
      >
        {products.map((p) => (
          <div
            key={p.id}
            className="w-[16.5rem] shrink-0 snap-start sm:w-[17.5rem] lg:w-[18rem]"
          >
            <ProductCard product={p} />
          </div>
        ))}
      </div>
    </div>
  );
}
