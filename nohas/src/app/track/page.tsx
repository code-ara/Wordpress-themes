import type { Metadata } from "next";
import { Suspense } from "react";
import { TrackView } from "@/components/track/track-view";

export const metadata: Metadata = {
  title: "پیگیری سفارش",
};

export default function TrackPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-5 py-24 text-center">
          <p className="font-serif text-3xl text-ink-soft">در حال بارگذاری پیگیری سفارش...</p>
        </div>
      }
    >
      <TrackView />
    </Suspense>
  );
}
