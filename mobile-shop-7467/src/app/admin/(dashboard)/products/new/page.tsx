import { ProductForm } from "@/components/admin/product-form";
import { getBrands, getCategories } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const [categories, brands] = await Promise.all([getCategories(), getBrands()]);

  return (
    <ProductForm
      categories={categories.map((category) => ({
        id: category.id,
        name: category.name,
        icon: category.icon,
      }))}
      brands={brands}
    />
  );
}
