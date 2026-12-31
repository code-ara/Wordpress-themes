import type { Metadata } from "next";
import { Suspense } from "react";
import { StaticPaymentView } from "@/components/static-payment-view";

export const metadata: Metadata = { title: "درگاه پرداخت اینترنتی" };

export default function StaticPaymentPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-cream text-sm text-stone-500">در حال اتصال به درگاه پرداخت…</div>}>
      <StaticPaymentView />
    </Suspense>
  );
}
