import type { Metadata } from "next";
import { StaticCatalog } from "@/components/StaticCatalog";
import { getPriceBounds, listAllCatalogItems, listCategories } from "@/lib/queries";

// Static export: the whole catalog is rendered once; filters / sorting / paging
// run in the browser (see StaticCatalog).
export const metadata: Metadata = {
  title: "فروشگاه لوازم خانگی برقام",
  description:
    "خرید اینترنتی لوازم خانگی برقی با گارانتی معتبر، نصب تخصصی و ارسال سراسری.",
};

export default async function ProductsPage() {
  const [items, categories, bounds] = await Promise.all([
    listAllCatalogItems(),
    listCategories(),
    getPriceBounds(),
  ]);

  return (
    <StaticCatalog
      items={items}
      categories={categories}
      bounds={{ min: bounds.min || 1_000_000, max: bounds.max || 100_000_000 }}
    />
  );
}
