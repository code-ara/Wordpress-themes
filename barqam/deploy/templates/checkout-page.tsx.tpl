import type { Metadata } from "next";
import { CheckoutClient } from "@/components/CheckoutClient";

export const metadata: Metadata = {
  title: "تکمیل فرآیند خرید",
  description: "ثبت اطلاعات تحویل‌گیرنده، انتخاب روش پرداخت و نهایی‌کردن سفارش لوازم خانگی.",
};

// Static export: coupon / install parameters are read from the browser URL.
export default function CheckoutPage() {
  return <CheckoutClient />;
}
