import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { AddToCart } from "@/components/add-to-cart";
import { ProductGrid } from "@/components/product-card";
import { ProductGallery } from "@/components/product-gallery";
import { ProductTabs } from "@/components/product-tabs";
import { Breadcrumbs, Price, SectionHeading, Stars } from "@/components/ui";
import { discountPercent, formatDate, toFaDigits } from "@/lib/format";
import { IS_STATIC } from "@/lib/format";
import { getApprovedReviews, getProductBySlug, getRelatedProducts, toDetail } from "@/lib/queries";
import { seedProducts } from "@/lib/seed-data";

export async function generateStaticParams() {
  return IS_STATIC ? seedProducts.map((p) => ({ slug: p.slug })) : [];
}

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(decodeURIComponent(slug));
  if (!product) return { title: "محصول یافت نشد" };
  return { title: product.name, description: product.shortDescription };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const row = await getProductBySlug(decodeURIComponent(slug));
  if (!row) notFound();

  const product = toDetail(row);
  const [related, reviewRows] = await Promise.all([getRelatedProducts(row), getApprovedReviews(row.id)]);
  const reviews = reviewRows.map((r) => ({
    id: r.id,
    name: r.name,
    rating: r.rating,
    comment: r.comment,
    date: formatDate(r.createdAt),
  }));
  const off = discountPercent(product.price, product.salePrice);

  const attributes: [string, string][] = [
    ["شناسه محصول", product.sku || "—"],
    ["دسته‌بندی", product.categoryName ?? "—"],
    ["برند", product.brand || "—"],
    ["جنس", product.material || "—"],
    ["سایزبندی", product.sizes.length ? product.sizes.map((s) => toFaDigits(s)).join("، ") : "فری‌سایز"],
    ["رنگ‌بندی", product.colors.length ? product.colors.map((c) => c.name).join("، ") : "—"],
  ];

  return (
    <>
      <div className="border-b border-stone-200 bg-cream">
        <div className="container-x py-4">
          <Breadcrumbs
            items={[
              { label: "خانه", href: "/" },
              { label: "فروشگاه", href: "/shop" },
              ...(product.categoryName && product.categorySlug
                ? [{ label: product.categoryName, href: `/shop?category=${product.categorySlug}` }]
                : []),
              { label: product.name },
            ]}
          />
        </div>
      </div>

      <div className="container-x grid gap-10 py-10 lg:grid-cols-2 lg:gap-14">
        <ProductGallery
          images={product.images}
          name={product.name}
          badge={off > 0 ? `${toFaDigits(off)}٪ تخفیف` : product.isNew ? "جدید" : null}
        />

        <div>
          {product.categoryName && product.categorySlug && (
            <Link
              href={`/shop?category=${product.categorySlug}`}
              className="text-sm font-semibold text-brand-600 hover:underline"
            >
              {product.categoryName}
            </Link>
          )}
          <h1 className="mt-2 text-2xl font-extrabold leading-[1.6] sm:text-[28px]">{product.name}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-stone-500">
            <span className="flex items-center gap-2">
              <Stars rating={product.ratingAvg} />
              <a href="#reviews" className="hover:text-brand-600">
                ({toFaDigits(product.ratingCount)} دیدگاه)
              </a>
            </span>
            <span className="text-stone-300">|</span>
            <span>
              شناسه: <span dir="ltr">{product.sku || "—"}</span>
            </span>
          </div>

          <div className="mt-6 border-y border-stone-200 py-5">
            <Price price={product.price} salePrice={product.salePrice} size="lg" />
          </div>

          {product.shortDescription && <p className="mt-5 leading-8 text-stone-600">{product.shortDescription}</p>}

          <AddToCart product={product} />

          <div className="mt-8 grid grid-cols-3 gap-3 rounded-xl bg-cream p-4 text-center text-xs">
            <div className="flex flex-col items-center gap-2">
              <Truck size={22} className="text-brand-600" />
              ارسال سریع به سراسر کشور
            </div>
            <div className="flex flex-col items-center gap-2">
              <ShieldCheck size={22} className="text-brand-600" />
              ضمانت اصالت کالا
            </div>
            <div className="flex flex-col items-center gap-2">
              <RotateCcw size={22} className="text-brand-600" />
              ۷ روز ضمانت بازگشت
            </div>
          </div>

          <dl className="mt-6 space-y-2 text-sm">
            <div className="flex gap-2">
              <dt className="text-stone-500">دسته:</dt>
              <dd>{product.categoryName ?? "—"}</dd>
            </div>
            {product.brand && (
              <div className="flex gap-2">
                <dt className="text-stone-500">برند:</dt>
                <dd>{product.brand}</dd>
              </div>
            )}
            {product.material && (
              <div className="flex gap-2">
                <dt className="text-stone-500">جنس:</dt>
                <dd>{product.material}</dd>
              </div>
            )}
          </dl>
        </div>
      </div>

      <div className="container-x">
        <ProductTabs
          productId={product.id}
          productName={product.name}
          description={product.description}
          attributes={attributes}
          reviews={reviews}
          ratingAvg={product.ratingAvg}
        />
      </div>

      {related.length > 0 && (
        <section className="container-x mt-16">
          <SectionHeading title="محصولات مرتبط" href={product.categorySlug ? `/shop?category=${product.categorySlug}` : "/shop"} />
          <ProductGrid products={related} />
        </section>
      )}
    </>
  );
}
