import type { Metadata } from "next";
import { Suspense } from "react";
import { SuccessView } from "@/components/checkout/success-view";

export const metadata: Metadata = {
  title: "سفارش شما با موفقیت ثبت شد",
};

export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-5 py-24 text-center">
          <p className="font-serif text-3xl text-ink-soft">در حال دریافت اطلاعات سفارش...</p>
        </div>
      }
    >
      <SuccessView />
    </Suspense>
  );
}
