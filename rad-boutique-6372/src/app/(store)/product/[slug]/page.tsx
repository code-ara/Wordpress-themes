import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/add-to-cart";
import { Gallery } from "@/components/gallery";
import { ChevronDownIcon, ReturnIcon, ScissorsIcon, Stars, TruckIcon } from "@/components/icons";
import { ProductGrid } from "@/components/product-card";
import { ReviewForm } from "@/components/review-form";
import { getApprovedReviews, getProductBySlug, getRelatedProducts } from "@/lib/data";
import { discountPercent, effectivePrice, formatDate, formatNumber, toFa } from "@/lib/format";
import { sizeGuideFor } from "@/lib/size-guide";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "محصول پیدا نشد" };
  return {
    title: product.name,
    description: product.description.slice(0, 160),
  };
}

function Accordion({ title, open = false, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details open={open} className="group border-b border-line">
      <summary className="flex items-center justify-between py-4 text-[15px] font-semibold">
        {title}
        <ChevronDownIcon className="h-5 w-5 text-muted transition-transform group-open:rotate-180" />
      </summary>
      <div className="pb-5 text-[15px] leading-8 text-graphite">{children}</div>
    </details>
  );
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [reviews, related] = await Promise.all([getApprovedReviews(product.id), getRelatedProducts(product, 4)]);

  const price = effectivePrice(product);
  const off = discountPercent(product.price, product.salePrice);
  const average = reviews.length ? reviews.reduce((n, r) => n + r.rating, 0) / reviews.length : 0;
  const averageLabel = toFa(average.toFixed(1)).replace(".", "٫");
  const guide = sizeGuideFor(product.categorySlug, product.sizes);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8 lg:pt-10">
      <nav aria-label="مسیر" className="text-[13px] text-muted">
        <Link href="/" className="hover:text-ink">
          خانه
        </Link>
        <span className="mx-2">/</span>
        <Link href="/shop" className="hover:text-ink">
          فروشگاه
        </Link>
        <span className="mx-2">/</span>
        <Link href={`/shop?cat=${product.categorySlug}`} className="hover:text-ink">
          {product.categoryName}
        </Link>
      </nav>

      <div className="mt-5 grid gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <Gallery images={product.images} name={product.name} badge={off > 0 ? `${toFa(off)}٪ تخفیف` : null} />
        </div>

        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <h1 className="display text-[38px] leading-[1.2] sm:text-5xl">{product.name}</h1>

            {reviews.length > 0 && (
              <a href="#reviews" className="mt-3 inline-flex items-center gap-2 text-sm text-graphite hover:text-ink">
                <Stars value={average} />
                <span>
                  {averageLabel} از ۵ <span className="text-muted">({toFa(reviews.length)} دیدگاه)</span>
                </span>
              </a>
            )}

            <p className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className={`text-[28px] font-bold ${off > 0 ? "text-wine" : "text-ink"}`}>
                {formatNumber(price)}
                <span className="ms-1.5 text-sm font-normal text-muted">تومان</span>
              </span>
              {off > 0 && <s className="text-base text-muted">{formatNumber(product.price)}</s>}
            </p>

            <p className="mt-5 text-[15.5px] leading-8 text-graphite">{product.description}</p>

            <div className="mt-7">
              <AddToCart
                product={{
                  id: product.id,
                  slug: product.slug,
                  name: product.name,
                  image: product.images[0] ?? "",
                  price,
                  stock: product.stock,
                  sizes: product.sizes,
                  colors: product.colors,
                }}
              />
            </div>

            <ul className="mt-6 space-y-2.5 border-t border-line pt-6 text-sm text-graphite">
              <li className="flex items-center gap-3">
                <TruckIcon className="h-5 w-5 shrink-0 text-tape-deep" />
                ارسال ۱ تا ۵ روز کاری؛ در تهران با پیک، همان روز
              </li>
              <li className="flex items-center gap-3">
                <ReturnIcon className="h-5 w-5 shrink-0 text-tape-deep" />
                ۷ روز مهلت تعویض یا مرجوعی
              </li>
              <li className="flex items-center gap-3">
                <ScissorsIcon className="h-5 w-5 shrink-0 text-tape-deep" />
                اصلاح سایز رایگان در آتلیهٔ راد
              </li>
            </ul>

            <div className="mt-6 border-t border-line">
              {product.specs.length > 0 && (
                <Accordion title="مشخصات" open>
                  <dl className="divide-y divide-line/70">
                    {product.specs.map((spec) => (
                      <div key={spec.label} className="flex gap-4 py-2">
                        <dt className="w-24 shrink-0 text-muted">{spec.label}</dt>
                        <dd className="text-ink">{spec.value}</dd>
                      </div>
                    ))}
                  </dl>
                </Accordion>
              )}
              {guide && (
                <Accordion title="راهنمای سایز">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[320px] text-center text-sm">
                      <thead>
                        <tr className="bg-ink text-chalk">
                          {guide.columns.map((col) => (
                            <th key={col} scope="col" className="px-3 py-2 font-medium">
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {guide.rows.map((row) => (
                          <tr key={row[0]} className="border-b border-line/70">
                            {row.map((cell, i) =>
                              i === 0 ? (
                                <th key={i} scope="row" className="px-3 py-2 font-semibold text-ink">
                                  {toFa(cell)}
                                </th>
                              ) : (
                                <td key={i} className="px-3 py-2">
                                  {toFa(cell).replace(".", "٫")}
                                </td>
                              ),
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="mt-3 text-[13.5px] leading-7 text-muted">{guide.note}</p>
                </Accordion>
              )}
              <Accordion title="ارسال و مرجوعی">
                <p>
                  سفارش‌ها هر روز کاری تا ساعت ۱۴ بسته‌بندی و تحویل پست، تیپاکس یا پیک می‌شوند. اگر سایز یا رنگ
                  مناسب نبود، تا ۷ روز بعد از تحویل می‌توانید کالای استفاده‌نشده را با برچسب و بسته‌بندی اصلی تعویض
                  کنید یا پس بفرستید.{" "}
                  <Link href="/about#shipping" className="font-medium text-ink underline underline-offset-4">
                    جزئیات بیشتر
                  </Link>
                </p>
              </Accordion>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section id="reviews" className="mt-16 scroll-mt-28 border-t border-line pt-12 lg:mt-24">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <h2 className="display text-4xl">
              دیدگاه خریداران
              {reviews.length > 0 && (
                <span className="ms-3 font-sans text-base font-normal text-muted">{toFa(reviews.length)} دیدگاه</span>
              )}
            </h2>
            {reviews.length === 0 ? (
              <p className="mt-5 text-[15px] text-muted">
                هنوز کسی دربارهٔ این محصول ننوشته است. اگر آن را خریده‌اید، تجربه‌تان به خریدار بعدی کمک می‌کند.
              </p>
            ) : (
              <ul className="mt-6 divide-y divide-line">
                {reviews.map((review) => (
                  <li key={review.id} className="py-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span className="font-semibold">{review.author}</span>
                        <Stars value={review.rating} />
                        <span className="sr-only">{toFa(review.rating)} از ۵</span>
                      </div>
                      <time className="text-[13px] text-muted">{formatDate(review.createdAt)}</time>
                    </div>
                    <p className="mt-2 text-[15px] leading-8 text-graphite">{review.body}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="lg:col-span-5">
            <ReviewForm productId={product.id} />
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-16 lg:mt-24">
          <h2 className="display text-4xl">پیشنهادهای مرتبط</h2>
          <div className="mt-8">
            <ProductGrid products={related} />
          </div>
        </section>
      )}
    </div>
  );
}
