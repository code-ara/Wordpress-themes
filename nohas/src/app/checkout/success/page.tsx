import type { Metadata } from "next";
import { CheckoutSuccessView } from "@/components/checkout/success-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "سفارش شما با موفقیت ثبت شد",
};

export default function CheckoutSuccessPage() {
  return <CheckoutSuccessView />;
}
