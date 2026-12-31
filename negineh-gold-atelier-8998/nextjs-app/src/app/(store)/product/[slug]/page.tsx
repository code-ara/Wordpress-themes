import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/add-to-cart";
import { ProductCard } from "@/components/product-card";
import { ProductGallery, ProductTabs } from "@/components/product-media";
import { ReviewForm } from "@/components/review-form";
import {
  getCategories,
  getProductBySlug,
  getRate,
  getRelated,
  getReviews,
} from "@/lib/data";
import { formatDate, formatToman, formatWeight, toFaDigits } from "@/lib/format";
import { priceBreakdown } from "@/lib/pricing";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [categories, rate, related, reviews] = await Promise.all([
    getCategories(),
    getRate(),
    getRelated(product.categorySlug, product.id, 4),
    getReviews(product.id),
  ]);

  const category = categories.find((row) => row.slug === product.categorySlug);
  const breakdown = priceBreakdown(product, rate);

  const specRows: { label: string; value: string }[] = [
    { label: "عیار طلا", value: `${toFaDigits(product.karat)} عیار` },
    { label: "وزن تقریبی", value: formatWeight(Number(product.weight)) },
    { label: "اجرت ساخت", value: `${toFaDigits(Number(product.wagePercent))} درصد` },
    { label: "قیمت نگین", value: product.stonePrice ? `${formatToman(product.stonePrice)} تومان` : "بدون نگین" },
    { label: "موجودی انبار", value: `${toFaDigits(product.stock)} عدد` },
    { label: "دسته‌بندی", value: category?.name ?? product.categorySlug },
    { label: "ضمانت", value: "ضمانت اصالت وزن و عیار" },
    { label: "ارسال", value: "۲ تا ۴ روز کاری، بیمه‌شده" },
  ];

  const rows = [
    { label: `ارزش طلای خام (${formatWeight(breakdown.weight)} × ${formatToman(breakdown.perGram)})`, value: breakdown.goldValue },
    { label: `اجرت ساخت (${toFaDigits(breakdown.wagePercent)}%)`, value: breakdown.wage },
    { label: "دستمزد ثابت ساخت", value: breakdown.making },
    { label: "قیمت نگین و سنگ", value: breakdown.stone },
    { label: "مالیات بر ارزش افزوده (۹٪ اجرت)", value: breakdown.tax },
  ];

  return (
    <div className="container-shop py-8">
      <nav className="mb-6 flex flex-wrap items-center gap-2 text-[12px] text-ink-soft/70">
        <Link href="/" className="hover:text-gold-600">
          خانه
        </Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-gold-600">
          فروشگاه
        </Link>
        <span>/</span>
        <Link href={`/shop?category=${product.categorySlug}`} className="hover:text-gold-600">
          {category?.name ?? product.categorySlug}
        </Link>
        <span>/</span>
        <span className="font-bold text-ink">{product.title}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[420px_1fr]">
        <ProductGallery images={product.images} title={product.title} />

        <div>
          <div className="flex flex-wrap items-center gap-2">
            {product.isNew ? <span className="badge badge-dark">جدید</span> : null}
            {product.sales > 90 ? <span className="badge badge-gold">پرفروش</span> : null}
            <span className="badge border border-cream-dark bg-cream text-ink-soft">
              کد کالا: {toFaDigits(1000 + product.id)}
            </span>
          </div>

          <h1 className="mt-3 text-2xl font-black leading-9 text-ink">{product.title}</h1>

          <div className="mt-2 flex flex-wrap items-center gap-3 text-[13px]">
            <span className="text-gold-500">★★★★★</span>
            <span className="font-bold">{toFaDigits(Number(product.rating))} از ۵</span>
            <span className="text-ink-soft/70">({toFaDigits(reviews.length)} دیدگاه ثبت‌شده)</span>
            <span className="text-ink-soft/70">
              {toFaDigits(product.sales)} فروش موفق
            </span>
          </div>

          <p className="mt-4 text-sm leading-8 text-ink-soft">{product.shortDesc}</p>

          <div className="mt-6 card p-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="text-[12px] text-ink-soft/70">قیمت نهایی (با اجرت و مالیات)</div>
                <div className="price text-3xl">
                  {formatToman(breakdown.total)} <span className="text-sm">تومان</span>
                </div>
              </div>
              <div className="text-left text-[12px] leading-6 text-ink-soft/80">
                <div>نرخ مبنای محاسبه: طلای {toFaDigits(product.karat)} عیار</div>
                <div>هر گرم {formatToman(breakdown.perGram)} تومان</div>
                <div>به‌روزرسانی نرخ: {formatDate(rate.updatedAt)}</div>
              </div>
            </div>

            <div className="mt-5 space-y-1.5 rounded-xl bg-cream p-4 text-[13px]">
              {rows.map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-3">
                  <span className="text-ink-soft">{row.label}</span>
                  <span className="font-bold">
                    {row.value ? `${formatToman(row.value)} تومان` : "—"}
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between gap-3 border-t border-dashed border-gold-300 pt-2 text-[14px] font-black text-gold-700">
                <span>جمع کل</span>
                <span>{formatToman(breakdown.total)} تومان</span>
              </div>
            </div>

            <div className="mt-5">
              <AddToCart
                product={{
                  id: product.id,
                  slug: product.slug,
                  title: product.title,
                  image: product.images[0] ?? "",
                  price: breakdown.total,
                  karat: product.karat,
                  weight: Number(product.weight),
                  stock: product.stock,
                }}
              />
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {[
              { icon: "🧾", text: "فاکتور رسمی همراه مرسوله" },
              { icon: "⚖️", text: "وزن دقیق روی ترازوی کالیبره" },
              { icon: "🚚", text: "ارسال بیمه‌شده سراسر ایران" },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-2 rounded-xl bg-white p-3 text-[12px] font-bold text-ink-soft shadow-sm">
                <span className="text-lg">{item.icon}</span>
                {item.text}
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap gap-2 text-[12px]">
            {product.tags.map((tag) => (
              <Link
                key={tag}
                href={`/shop?tag=${encodeURIComponent(tag)}`}
                className="rounded-full border border-cream-dark bg-white px-3 py-1 font-bold text-ink-soft hover:border-gold-300"
              >
                #{tag}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-10">
        <ProductTabs
          tabs={[
            {
              id: "desc",
              label: "توضیحات محصول",
              content: (
                <div className="prose-fa text-sm leading-8 text-ink-soft">
                  {product.description
                    .split("\n")
                    .filter(Boolean)
                    .map((paragraph, index) => (
                      <p key={index}>{paragraph}</p>
                    ))}
                  <p>
                    توجه: وزن محصولات دست‌ساز ممکن است ±۰.۰۵ گرم متفاوت باشد و قیمت نهایی در فاکتور
                    بر اساس وزن دقیق محاسبه می‌شود. قیمت‌های این فروشگاه بر مبنای نرخ لحظه‌ای طلا
                    محاسبه می‌شوند و تا ۳۰ دقیقه پس از ثبت سفارش معتبر است.
                  </p>
                </div>
              ),
            },
            {
              id: "specs",
              label: "مشخصات فنی",
              content: (
                <table className="w-full text-[13px]">
                  <tbody className="divide-y divide-cream-dark">
                    {specRows.map((row) => (
                      <tr key={row.label}>
                        <th className="w-48 py-3 text-right font-bold text-ink-soft">{row.label}</th>
                        <td className="py-3 text-ink">{row.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ),
            },
            {
              id: "reviews",
              label: `دیدگاه‌ها (${toFaDigits(reviews.length)})`,
              content: (
                <div className="space-y-5">
                  {reviews.length === 0 ? (
                    <p className="text-sm text-ink-soft/80">
                      هنوز دیدگاهی برای این محصول ثبت نشده است؛ اولین نفر باشید!
                    </p>
                  ) : (
                    <ul className="space-y-4">
                      {reviews.map((review) => (
                        <li key={review.id} className="rounded-xl border border-cream-dark p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-sm font-black text-ink">{review.name}</span>
                            <span className="text-[12px] text-ink-soft/60">
                              {formatDate(review.createdAt)}
                            </span>
                          </div>
                          <div className="mt-1 text-gold-500">
                            {"★".repeat(review.rating)}
                            <span className="text-cream-dark">{"★".repeat(5 - review.rating)}</span>
                          </div>
                          <p className="mt-2 text-[13px] leading-7 text-ink-soft">{review.comment}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                  <ReviewForm productId={product.id} />
                </div>
              ),
            },
          ]}
        />
      </div>

      {related.length ? (
        <section className="mt-12">
          <div className="section-title">محصولات مرتبط</div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={{
                  id: item.id,
                  slug: item.slug,
                  title: item.title,
                  price: item.price,
                  karat: item.karat,
                  weight: item.weight,
                  image: item.images[0] ?? "",
                  stock: item.stock,
                  isNew: item.isNew,
                  rating: item.rating,
                  ratingCount: item.ratingCount,
                  sales: item.sales,
                  shortDesc: item.shortDesc,
                }}
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
