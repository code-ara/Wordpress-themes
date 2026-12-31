import type { Metadata } from "next";
import { CartView } from "@/components/cart-view";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "سبد خرید" };

export default function CartPage() {
  return (
    <>
      <PageHeader title="سبد خرید" crumbs={[{ label: "خانه", href: "/" }, { label: "سبد خرید" }]} />
      <CartView />
    </>
  );
}
