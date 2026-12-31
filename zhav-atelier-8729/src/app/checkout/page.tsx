import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutForm } from "@/components/checkout-form";

export const metadata: Metadata = {
  title: "تسویه‌حساب",
  description: "تکمیل سفارش و پرداخت در بوتیک ژاو.",
};

export default function CheckoutPage() {
  return (
    <div className="container-shop py-10">
      <nav className="flex items-center gap-2 text-xs text-ink-400" aria-label="مسیر صفحه">
        <Link href="/" className="transition-colors hover:text-blush-600">خانه</Link>
        <span>/</span>
        <Link href="/cart" className="transition-colors hover:text-blush-600">سبد خرید</Link>
        <span>/</span>
        <span className="font-bold text-ink-700">تسویه‌حساب</span>
      </nav>
      <h1 className="mt-4 mb-8 text-3xl font-black tracking-tight">تسویه‌حساب</h1>
      <CheckoutForm />
    </div>
  );
}