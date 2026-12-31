import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getAllProducts,
  getCategories,
  getProductBySlug,
  getProductReviews,
  getRelatedProducts,
} from "@/lib/queries";
import { ProductDetail } from "@/components/product/product-detail";
import { ProductCard } from "@/components/product-card";

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  const all = await getAllProducts();
  return all.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "محصول یافت نشد" };
  return {
    title: product.name,
    description: product.subtitle,
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [related, reviews, categories] = await Promise.all([
    getRelatedProducts(product, 4),
    getProductReviews(product.slug),
    getCategories(),
  ]);
  const catName =
    categories.find((c) => c.slug === product.categorySlug)?.name ?? "فروشگاه";

  return (
    <div className="bg-paper pb-24">
      {/* مسیر ناوبری */}
      <div className="border-b border-ink/15 bg-paper-2 py-4">
        <nav
          aria-label="مسیر صفحه"
          className="mx-auto flex max-w-[1360px] flex-wrap items-center gap-2 px-5 text-xs text-ink-soft md:px-10"
        >
          <Link href="/" className="hover:text-clay">
            خانه
          </Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-clay">
            فروشگاه
          </Link>
          <span>/</span>
          <Link href={`/shop?category=${product.categorySlug}`} className="hover:text-clay">
            {catName}
          </Link>
          <span>/</span>
          <span className="font-bold text-ink">{product.name}</span>
        </nav>
      </div>

      <ProductDetail
        product={product}
        initialReviews={reviews}
        categoryName={catName}
      />

      {/* محصولات مرتبط */}
      <section className="mx-auto mt-24 max-w-[1360px] px-5 md:px-10">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <p className="text-xs font-bold text-clay">همنشین‌های سفره</p>
            <h2 className="mt-2 font-serif text-4xl font-bold">محصولات مرتبط</h2>
          </div>
          <Link href="/shop" className="text-xs font-bold text-clay underline underline-offset-4">
            دیدن همه فروشگاه ←
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {related.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
