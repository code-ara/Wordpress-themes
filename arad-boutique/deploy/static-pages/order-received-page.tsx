import type { Metadata } from "next";
import { Suspense } from "react";
import { StaticOrderReceivedView } from "@/components/static-order-received-view";

export const metadata: Metadata = { title: "سفارش دریافت شد" };

export default function StaticOrderReceivedPage() {
  return (
    <Suspense fallback={<div className="container-x py-16 text-center text-sm text-stone-500">در حال بارگذاری سفارش…</div>}>
      <StaticOrderReceivedView />
    </Suspense>
  );
}
