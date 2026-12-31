"use client";

import { useState } from "react";
import { FilterIcon } from "@/components/icons";
import { Filters, type ShopState } from "@/components/ShopControls";
import type { CategoryData } from "@/lib/types";

export function ShopSidebar({
  categories,
  brands,
  bounds,
  state,
}: {
  categories: CategoryData[];
  brands: string[];
  bounds: { min: number; max: number };
  state: ShopState;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <aside className="hidden w-[17rem] shrink-0 lg:block">
        <div className="sticky top-32">
          <Filters categories={categories} brands={brands} bounds={bounds} state={state} />
        </div>
      </aside>

      <button
        type="button"
        onClick={() => setOpen(true)}
        className="btn btn-primary fixed bottom-5 right-5 z-40 h-12 gap-2 px-5 text-sm shadow-[0_18px_36px_-16px_rgba(15,47,44,0.8)] lg:hidden"
      >
        <FilterIcon className="h-4 w-4" />
        فیلترها
      </button>

      {open && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button
            type="button"
            aria-label="بستن فیلترها"
            className="absolute inset-0 bg-ink/50 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute inset-y-0 right-0 w-[min(90vw,20rem)] animate-fade-up overflow-y-auto bg-sand-50 p-3 shadow-2xl">
            <Filters
              categories={categories}
              brands={brands}
              bounds={bounds}
              state={state}
              onMobileClose={() => setOpen(false)}
            />
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="btn btn-primary mt-3 h-11 w-full text-sm"
            >
              مشاهده نتایج
            </button>
          </aside>
        </div>
      )}
    </>
  );
}
