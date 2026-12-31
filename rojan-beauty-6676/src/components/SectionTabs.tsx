"use client";

import Link from "next/link";
import { useState } from "react";

import { ProductCard } from "@/components/ProductCard";
import { ArrowLeft } from "@/components/Icons";
import type { ProductData } from "@/lib/types";

export type TabGroup = { label: string; href: string; products: ProductData[] };

export function SectionTabs({ tabs }: { tabs: TabGroup[] }) {
  const [active, setActive] = useState(0);
  const current = tabs[active] ?? tabs[0];

  if (!current) return null;

  return (
    <div>
      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {tabs.map((tab, index) => (
          <button
            key={tab.label}
            type="button"
            onClick={() => setActive(index)}
            className={`btn h-10 shrink-0 px-5 text-[13px] transition ${
              index === active
                ? "btn-dark text-white"
                : "border border-plum-200 bg-white text-plum-600 hover:border-brand-300 hover:text-brand-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div key={current.label} className="animate-fade-in mt-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {current.products.map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </div>

      <div className="mt-8 flex justify-center">
        <Link href={current.href} className="btn btn-ghost h-12 px-7 text-[13px]">
          مشاهده همه محصولات
          <ArrowLeft className="size-4" />
        </Link>
      </div>
    </div>
  );
}
