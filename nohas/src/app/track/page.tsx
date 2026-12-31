import type { Metadata } from "next";
import { TrackView } from "@/components/track/track-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "پیگیری سفارش",
};

export default function TrackPage() {
  return <TrackView />;
}
