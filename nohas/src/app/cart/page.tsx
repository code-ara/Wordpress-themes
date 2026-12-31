import type { Metadata } from "next";
import { CartView } from "@/components/cart/cart-view";
import { getBestsellers } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "سبد خرید",
};

export default async function CartPage() {
  const suggestions = await getBestsellers(4);
  return <CartView suggestions={suggestions} />;
}
