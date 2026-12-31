import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Gallery,
  ProductTabs,
  PurchaseBox,
  RecentlyViewed,
  RelatedProducts,
  StickyBuyBar,
} from "@/components/ProductDetailClient";
import { RecentTracker } from "@/components/RecentTracker";
import { CATEGORY_ICONS, ShieldIcon, TruckIcon } from "@/components/icons";
import { formatNumber, formatToman } from "@/lib/format";
import { getProductBySlug, getRelated, getReviewsForProduct } from "@/lib/queries";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "محصول پیدا نشد" };
  return {
    title: `خرید ${product.name}`,
    description: `${product.shortDescription ?? product.name} — قیمت ${formatToman(
      product.price,
    )} با گارانتی رسمی، ارسال سراسری و امکان خرید اقساطی از فروشگاه برقام.`,
    keywords: [product.name, product.brand, product.categoryName ?? "لوازم خانگی"],
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [reviews, related] = await Promise.all([
    getReviewsForProduct(product.id),
    getRelated(product.id, product.categoryId, 4),
  ]);

  const Icon = CATEGORY_ICONS[product.categorySlug === "tv-audio" ? "tv" : "box"];

  return (
    <div className="pb-24 lg:pb-10">
      <RecentTracker product={product} />

      <div className="container-x pt-6">
        <nav className="mb-5 flex flex-wrap items-center gap-1.5 text-[11.5px] text-ink-soft">
          <Link href="/" className="hover:text-brand-700">
            خانه
          </Link>
          <span>/</span>
          <Link href="/products" className="hover:text-brand-700">
            فروشگاه
          </Link>
          <span>/</span>
          {product.categorySlug && (
            <>
              <Link
                href={`/products?category=${product.categorySlug}`}
                className="hover:text-brand-700"
              >
                {product.categoryName}
              </Link>
              <span>/</span>
            </>
          )}
          <span className="line-clamp-1 max-w-xs font-bold text-ink">{product.brand}</span>
        </nav>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          <div className="space-y-5">
            <div>
              <h1 className="text-xl font-black leading-9 text-ink md:text-[1.6rem] md:leading-10">
                {product.name}
              </h1>
              <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-ink-soft">
                <span className="chip bg-sand-100">
                  <Icon className="h-3.5 w-3.5" />
                  {product.categoryName}
                </span>
                <span>برند: {product.brand}</span>
                <span>کد کالا: {product.sku}</span>
                <span>{formatNumber(product.views)} بازدید</span>
              </p>
            </div>
            <Gallery product={product} />

            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { icon: TruckIcon, title: "ارسال بیمه‌شده", text: "تحویل در تهران از ۳ ساعت" },
                { icon: ShieldIcon, title: "گارانتی رسمی", text: product.warranty ?? "گارانتی شرکتی" },
                {
                  icon: CATEGORY_ICONS.smart,
                  title: "مشاوره تخصصی",
                  text: "۰۲۱-۹۱۰۰۹۲۰۰ (۹ تا ۲۱)",
                },
              ].map((f) => (
                <div key={f.title} className="card-soft flex items-start gap-3 p-3.5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                    <f.icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-bold text-ink">{f.title}</p>
                    <p className="mt-0.5 truncate text-[11px] text-ink-soft">{f.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:sticky lg:top-32 lg:self-start">
            <PurchaseBox product={product} />
          </div>
        </div>

        <div className="mt-8">
          <ProductTabs product={product} reviews={reviews} />
        </div>
      </div>

      <RelatedProducts products={related} />
      <RecentlyViewed />
      <StickyBuyBar product={product} />
    </div>
  );
}
