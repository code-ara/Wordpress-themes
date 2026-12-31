import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { WishlistView } from "@/components/wishlist-view";

export const metadata: Metadata = { title: "علاقه‌مندی‌ها" };

export default function WishlistPage() {
  return (
    <>
      <PageHeader title="علاقه‌مندی‌های من" crumbs={[{ label: "خانه", href: "/" }, { label: "علاقه‌مندی‌ها" }]} />
      <WishlistView />
    </>
  );
}
