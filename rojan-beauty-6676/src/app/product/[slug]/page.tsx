import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ArrowLeft } from "@/components/Icons";
import { ProductCard } from "@/components/ProductCard";
import { ProductView } from "@/components/ProductView";
import { ReviewsPanel } from "@/components/ReviewsPanel";
import {
  getCategories,
  getProductBySlug,
  getProductReviews,
  getRelated,
  searchProducts,
} from "@/lib/queries";
import { toProductData, type ReviewData } from "@/lib/types";

export const dynamic = "force-dynamic";

// لازم برای خروجی استاتیک (GitHub Pages): همه‌ی صفحه‌های محصول از پیش ساخته می‌شوند.
export const dynamicParams = false;

export async function generateStaticParams() {
  const { items } = await searchProducts({ perPage: 500, page: 1 });
  return items.map((item) => ({ slug: item.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "محصول یافت نشد" };
  return {
    title: `خرید ${product.name} — ${product.brand}`,
    description: product.shortDescription,
    keywords: [product.name, product.brand, "خرید لوازم آرایشی", product.categorySlug],
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [reviewRows, relatedRows, categories] = await Promise.all([
    getProductReviews(product.slug),
    getRelated(product, 4),
    getCategories(),
  ]);

  const reviews: ReviewData[] = reviewRows.map((row) => ({
    id: row.id,
    author: row.author,
    rating: row.rating,
    title: row.title,
    body: row.body,
    createdAt: row.createdAt.toISOString(),
  }));

  const distribution = [0, 0, 0, 0, 0];
  reviews.forEach((review) => {
    const index = 5 - Math.max(1, Math.min(5, review.rating));
    distribution[index] += 1;
  });

  const categoryName = categories.find((row) => row.slug === product.categorySlug)?.name ?? "زیبایی";
  const ratingValue = product.reviewCount ? product.rating / 10 : 0;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.images,
    description: product.shortDescription,
    brand: { "@type": "Brand", name: product.brand },
    sku: `RJ-${product.id}`,
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: ratingValue.toFixed(1),
      reviewCount: String(product.reviewCount),
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "IRR",
      price: String(product.price),
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <ProductView product={toProductData(product)} categoryName={categoryName} ratingValue={ratingValue} />

      <div className="container-x">
        <ReviewsPanel
          slug={product.slug}
          initialReviews={reviews}
          summary={{ avg: ratingValue, count: product.reviewCount, distribution }}
        />
      </div>

      {relatedRows.length > 0 && (
        <section className="container-x py-14">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="kicker">شاید بپسندید</p>
              <h2 className="section-title mt-2">محصولات مشابه در {categoryName}</h2>
            </div>
            <Link href={`/shop?category=${product.categorySlug}`} className="btn btn-ghost h-11 px-5 text-[13px]">
              همه محصولات دسته
              <ArrowLeft className="size-4" />
            </Link>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {relatedRows.map((row) => (
              <ProductCard key={row.slug} product={toProductData(row)} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
