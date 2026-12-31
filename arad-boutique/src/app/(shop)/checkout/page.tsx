import type { Metadata } from "next";
import { CheckoutView } from "@/components/checkout-view";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "تسویه حساب" };

export default function CheckoutPage() {
  return (
    <>
      <PageHeader
        title="تسویه حساب"
        crumbs={[{ label: "خانه", href: "/" }, { label: "سبد خرید", href: "/cart" }, { label: "تسویه حساب" }]}
      />
      <CheckoutView />
    </>
  );
}
