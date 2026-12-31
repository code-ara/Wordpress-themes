import Storefront from "@/components/storefront";
import { INITIAL_PRODUCTS } from "@/lib/catalog";
import { getCatalog } from "@/lib/store";

export default async function HomePage() {
  const products = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1" ? INITIAL_PRODUCTS : await getCatalog();
  return <Storefront products={products} />;
}
