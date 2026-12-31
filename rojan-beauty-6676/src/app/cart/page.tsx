import type { Metadata } from "next";

import { CartPageView } from "@/components/CartPageView";
import { searchProducts } from "@/lib/queries";
import { toProductData } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "سبد خرید",
  description: "مشاهده و مدیریت محصولات سبد خرید در فروشگاه رُژان بیوتی.",
};

export default async function CartPage() {
  const suggestions = await searchProducts({ sort: "bestselling", perPage: 4 });

  return <CartPageView suggestions={suggestions.items.map(toProductData)} />;
}
