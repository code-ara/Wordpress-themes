"use client";

import { useEffect } from "react";
import { useStore } from "@/components/store";
import type { ProductCardData } from "@/lib/types";

export function RecentTracker({ product }: { product: ProductCardData }) {
  const { pushRecent } = useStore();
  useEffect(() => {
    pushRecent(product);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id]);
  return null;
}
