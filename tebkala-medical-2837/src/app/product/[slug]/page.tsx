import React from "react";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { categories, products, reviews } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { and, desc, eq, ne } from "drizzle-orm";
import ProductDetailClient from "@/components/ProductDetailClient";
import ProductCard from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await ensureSeeded();
  const { slug } = await params;

  const [product] = await db
    .select({
      id: products.id,
      title: products.title,
      slug: products.slug,
      sku: products.sku,
      categoryId: products.categoryId,
      categoryName: categories.name,
      categorySlug: categories.slug,
      brand: products.brand,
      shortDescription: products.shortDescription,
      description: products.description,
      price: products.price,
      salePrice: products.salePrice,
      stock: products.stock,
      imageUrl: products.imageUrl,
      gallery: products.gallery,
      specs: products.specs,
      warranty: products.warranty,
      licenseCode: products.licenseCode,
      rating: products.rating,
      reviewCount: products.reviewCount,
    })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(eq(products.slug, slug))
    .limit(1);

  if (!product) {
    notFound();
  }

  const productReviews = await db
    .select()
    .from(reviews)
    .where(eq(reviews.productId, product.id))
    .orderBy(desc(reviews.createdAt));

  const relatedProducts = await db
    .select({
      id: products.id,
      title: products.title,
      slug: products.slug,
      sku: products.sku,
      brand: products.brand,
      categoryName: categories.name,
      price: products.price,
      salePrice: products.salePrice,
      stock: products.stock,
      imageUrl: products.imageUrl,
      warranty: products.warranty,
      licenseCode: products.licenseCode,
      rating: products.rating,
      reviewCount: products.reviewCount,
    })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(
      and(
        eq(products.categoryId, product.categoryId),
        ne(products.id, product.id)
      )
    )
    .limit(4);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-12">
      <ProductDetailClient product={product} initialReviews={productReviews} />

      {relatedProducts.length > 0 && (
        <section>
          <h2 className="text-xl font-black text-slate-900 mb-5">
            محصولات مرتبط در همین دسته‌بندی
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
