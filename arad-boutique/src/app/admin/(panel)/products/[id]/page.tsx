import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { categories, products } from "@/db/schema";
import { ProductForm } from "@/components/admin/product-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "ویرایش محصول" };

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function EditProductPage({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) notFound();
  const [[product], cats] = await Promise.all([
    db.select().from(products).where(eq(products.id, productId)).limit(1),
    db.select({ id: categories.id, name: categories.name }).from(categories).orderBy(asc(categories.sortOrder)),
  ]);
  if (!product) notFound();

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h1 className="wp-h1">ویرایش محصول</h1>
        <Link href="/admin/products/new" className="wp-btn">
          افزودن محصول
        </Link>
      </div>
      {sp.saved && (
        <div className="wp-notice wp-notice-success mb-4">
          محصول با موفقیت ذخیره شد.{" "}
          {product.status === "publish" && (
            <Link href={`/product/${product.slug}`} target="_blank" className="wp-link">
              نمایش محصول
            </Link>
          )}
        </div>
      )}
      <ProductForm
        key={product.updatedAt.toISOString()}
        categories={cats}
        viewHref={product.status === "publish" ? `/product/${product.slug}` : undefined}
        initial={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          shortDescription: product.shortDescription,
          description: product.description,
          price: product.price,
          salePrice: product.salePrice,
          categoryId: product.categoryId,
          images: product.images,
          sizes: product.sizes,
          colors: product.colors,
          stock: product.stock,
          sku: product.sku,
          material: product.material,
          brand: product.brand,
          featured: product.featured,
          status: product.status === "draft" ? "draft" : "publish",
        }}
      />
    </div>
  );
}
