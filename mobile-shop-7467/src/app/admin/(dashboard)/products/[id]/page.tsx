import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";
import { getBrands, getCategories, getProductById } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const productId = Number(id);
  if (!Number.isInteger(productId)) notFound();

  const [product, categories, brands] = await Promise.all([
    getProductById(productId),
    getCategories(),
    getBrands(),
  ]);

  if (!product) notFound();

  return (
    <ProductForm
      categories={categories.map((category) => ({
        id: category.id,
        name: category.name,
        icon: category.icon,
      }))}
      brands={brands}
      initial={{
        id: product.id,
        name: product.name,
        slug: product.slug,
        brand: product.brand,
        categoryId: product.categoryId,
        price: product.price,
        salePrice: product.salePrice,
        stock: product.stock,
        badge: product.badge ?? "",
        imageUrl: product.imageUrl,
        shortDescription: product.shortDescription,
        description: product.description,
        colors: product.colors,
        specs: product.specs,
        isFeatured: product.isFeatured,
        isActive: product.isActive,
      }}
    />
  );
}
