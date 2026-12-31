import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/product-form";
import { PageHead } from "@/components/admin/ui";
import { getAdminProduct, listCategoriesBasic } from "@/lib/admin-data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "ویرایش محصول" };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) notFound();

  const [product, categories] = await Promise.all([getAdminProduct(productId), listCategoriesBasic()]);
  if (!product) notFound();

  const initial: Record<string, string> = {
    id: String(product.id),
    name: product.name,
    slug: product.slug,
    categoryId: String(product.categoryId),
    price: String(product.price),
    salePrice: product.salePrice ? String(product.salePrice) : "",
    stock: String(product.stock),
    sizes: product.sizes.join("، "),
    colors: product.colors.map((c) => `${c.hex} | ${c.name}`).join("\n"),
    images: product.images.join("\n"),
    specs: product.specs.map((s) => `${s.label}: ${s.value}`).join("\n"),
    description: product.description,
    featured: product.featured ? "1" : "",
    isActive: product.isActive ? "1" : "",
  };

  return (
    <>
      <Link href="/admin/products" className="text-sm text-muted underline underline-offset-4 hover:text-ink">
        بازگشت به محصولات
      </Link>
      <div className="mt-3">
        <PageHead
          title="ویرایش محصول"
          sub={product.name}
          action={
            product.isActive ? (
              <Link href={`/product/${product.slug}`} className="btn btn-outline" target="_blank">
                دیدن در فروشگاه
              </Link>
            ) : undefined
          }
        />
      </div>
      <ProductForm initial={initial} categories={categories} isEdit />
    </>
  );
}
