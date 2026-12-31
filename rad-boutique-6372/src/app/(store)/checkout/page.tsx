import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutForm } from "@/components/checkout-form";

export const metadata: Metadata = { title: "ثبت سفارش", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8 lg:pt-12">
      <nav aria-label="مسیر" className="text-[13px] text-muted">
        <Link href="/cart" className="hover:text-ink">
          سبد خرید
        </Link>
        <span className="mx-2">/</span>
        <span className="text-ink">ثبت سفارش</span>
      </nav>
      <h1 className="display mt-3 text-[40px] sm:text-[52px]">ثبت سفارش</h1>
      <CheckoutForm />
    </div>
  );
}
