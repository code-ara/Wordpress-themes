import type { Metadata } from "next";
import { Suspense } from "react";
import { StaticTrackView } from "@/components/static-track-view";

export const metadata: Metadata = { title: "پیگیری سفارش" };

export default function StaticTrackPage() {
  return (
    <Suspense fallback={<div className="container-x py-16 text-center text-sm text-stone-500">در حال بارگذاری…</div>}>
      <StaticTrackView />
    </Suspense>
  );
}
