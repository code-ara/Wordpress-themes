import type { Metadata } from "next";
import { getAllProducts } from "@/lib/queries";
import { WishlistView } from "@/components/wishlist/wishlist-view";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "علاقه‌مندی‌های من",
};

export default async function WishlistPage() {
  const products = await getAllProducts();
  return <WishlistView products={products} />;
}
