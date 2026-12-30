import type { Metadata } from "next";

import { CheckoutForm } from "@/components/CheckoutForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "تکمیل خرید",
  description: "ثبت سفارش و پرداخت امن در فروشگاه اینترنتی رُژان بیوتی.",
};

export default function CheckoutPage() {
  return <CheckoutForm />;
}
