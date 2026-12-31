import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { ProductCard } from "@/components/product-card";
import { RatingStars } from "@/components/rating-stars";
import { ReviewForm } from "@/components/review-form";
import { discountPercent, faDigits, formatDate, formatToman } from "@/lib/format";
import {
  getCategories,
  getProductBySlug,
  getProductReviews,
  getProducts,
  getRelatedProducts,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

// لازم برای خروجی استاتیک (GitHub Pages): همه‌ی صفحه‌های محصول از پیش ساخته می‌شوند.
export const dynamicParams = false;

export async function generateStaticParams() {
  const { items } = await getProducts({ limit: 500 });
  return items.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "محصول یافت نشد" };
  return { title: product.name, description: product.shortDescription };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product || !product.isActive) notFound();

  const [reviews, related, categories] = await Promise.all([
    getProductReviews(product.id),
    getRelatedProducts(product.categoryId, product.id, 4),
    getCategories(),
  ]);

  const category = categories.find((item) => item.id === product.categoryId);
  const price = product.salePrice ?? product.price;
  const off = discountPercent(product.price, product.salePrice);
  const inStock = product.stock > 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8">
      <nav className="flex flex-wrap items-center gap-2 text-[11px] text-ink-600/60">
        <Link href="/" className="hover:text-brand-600">
          خانه
        </Link>
        <span>/</span>
        <Link href="/products" className="hover:text-brand-600">
          فروشگاه
        </Link>
        {category && (
          <>
            <span>/</span>
            <Link href={`/products?category=${category.slug}`} className="hover:text-brand-600">
              {category.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="line-clamp-1 text-ink-900">{product.name}</span>
      </nav>

      <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_1.05fr]">
        {/* Gallery */}
        <div className="rounded-3xl border border-ink-100 bg-white p-5">
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-gradient-to-br from-ink-50 to-white">
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 600px"
              className="object-contain p-6"
            />
            {off > 0 && (
              <span className="absolute start-4 top-4 rounded-full bg-rose-500 px-3 py-1 text-xs font-bold text-white">
                ٪{faDigits(off)} تخفیف
              </span>
            )}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px] text-ink-600/70">
            {[
              { icon: "🚚", label: "ارسال سریع" },
              { icon: "🛡️", label: "گارانتی اصالت" },
              { icon: "↩️", label: "۷ روز بازگشت" },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl bg-ink-50 px-2 py-3">
                <p className="text-base">{item.icon}</p>
                <p className="mt-1 font-semibold">{item.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="space-y-5">
          <div className="rounded-3xl border border-ink-100 bg-white p-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand-700">
                {product.brand}
              </span>
              {product.badge && (
                <span className="rounded-lg bg-ink-900 px-2.5 py-1 text-[11px] font-bold text-white">
                  {product.badge}
                </span>
              )}
              {category && (
                <Link
                  href={`/products?category=${category.slug}`}
                  className="rounded-lg bg-ink-50 px-2.5 py-1 text-[11px] font-semibold text-ink-700"
                >
                  {category.icon} {category.name}
                </Link>
              )}
            </div>

            <h1 className="mt-4 text-xl font-extrabold leading-8 text-ink-900 sm:text-2xl sm:leading-9">
              {product.name}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              <RatingStars rating={product.rating} reviewCount={product.reviewCount} size="md" />
              <span className="text-[11px] text-ink-600/50">
                {faDigits(reviews.length)} دیدگاه ثبت‌شده
              </span>
            </div>

            <p className="mt-4 text-sm leading-7 text-ink-600/80">{product.shortDescription}</p>

            {product.colors.length > 0 && (
              <div className="mt-5">
                <p className="text-xs font-bold text-ink-900">رنگ‌بندی موجود:</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.colors.map((color) => (
                    <span
                      key={color}
                      className="rounded-xl border border-ink-100 px-3 py-1.5 text-[11px] font-medium text-ink-700"
                    >
                      {color}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-end justify-between gap-4 rounded-2xl bg-ink-50 p-4">
              <div>
                {off > 0 && (
                  <span className="block text-xs text-ink-600/40 line-through">
                    {formatToman(product.price)}
                  </span>
                )}
                <span className="text-2xl font-extrabold text-ink-900">{formatToman(price)}</span>
                {off > 0 && (
                  <span className="mt-1 block text-[11px] font-bold text-emerald-600">
                    {formatToman(product.price - price)} سود شما
                  </span>
                )}
              </div>
              <span
                className={`rounded-xl px-3 py-1.5 text-[11px] font-bold ${
                  inStock ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-600"
                }`}
              >
                {inStock ? `موجود در انبار (${faDigits(product.stock)} عدد)` : "ناموجود"}
              </span>
            </div>

            <AddToCartButton
              withQuantity
              className="mt-5"
              product={{
                id: product.id,
                slug: product.slug,
                name: product.name,
                brand: product.brand,
                imageUrl: product.imageUrl,
                price,
                stock: product.stock,
              }}
            />
          </div>

          {product.specs.length > 0 && (
            <div className="rounded-3xl border border-ink-100 bg-white p-6">
              <p className="text-sm font-bold text-ink-900">مشخصات فنی</p>
              <dl className="mt-4 divide-y divide-ink-100 text-xs">
                {product.specs.map((spec) => (
                  <div key={spec.label} className="flex items-start gap-4 py-3">
                    <dt className="w-28 shrink-0 font-semibold text-ink-600/60">{spec.label}</dt>
                    <dd className="font-medium text-ink-900">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {/* Description */}
      <section className="mt-6 rounded-3xl border border-ink-100 bg-white p-6">
        <h2 className="text-base font-extrabold text-ink-900">معرفی و بررسی محصول</h2>
        <p className="mt-4 text-sm leading-8 text-ink-600/80">{product.description}</p>
      </section>

      {/* Reviews */}
      <section className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="rounded-3xl border border-ink-100 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-ink-900">دیدگاه کاربران</h2>
            <RatingStars rating={product.rating} reviewCount={product.reviewCount} />
          </div>
          {reviews.length === 0 ? (
            <p className="mt-5 rounded-2xl bg-ink-50 p-5 text-xs leading-6 text-ink-600/70">
              هنوز دیدگاهی برای این محصول ثبت نشده است. اولین نفری باشید که تجربه‌اش را می‌نویسد.
            </p>
          ) : (
            <ul className="mt-5 space-y-4">
              {reviews.map((review) => (
                <li key={review.id} className="rounded-2xl border border-ink-100 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-bold text-ink-900">{review.author}</p>
                    <span className="text-[10px] text-ink-600/40">
                      {formatDate(review.createdAt)}
                    </span>
                  </div>
                  <div className="mt-1.5">
                    <RatingStars rating={review.rating} />
                  </div>
                  <p className="mt-2 text-xs leading-6 text-ink-600/80">{review.body}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
        <ReviewForm productId={product.id} />
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="text-lg font-extrabold text-ink-900">محصولات مشابه</h2>
          <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
