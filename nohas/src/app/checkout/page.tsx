import type { Metadata } from "next";
import { CheckoutFlow } from "@/components/checkout/checkout-flow";

export const metadata = {
  title: "تسویه‌حساب سه‌مرحله‌ای",
};

export default function CheckoutPage() {
  return <CheckoutFlow />;
}
