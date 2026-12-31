import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/add-to-cart";
import {
  IconCheck,
  IconChevronDown,
  IconRefresh,
  IconShield,
  IconTruck,
} from "@/components/icons";
import { Price } from "@/components/price";
import { ProductCard } from "@/components/product-card";
import { Stars } from "@/components/stars";
import { getProductBySlug, getRelatedProducts } from "@/lib/queries";
import { discountPercent, faNum } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "محصول پیدا نشد" };
  return { title: product.name, description: product.description };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = await getRelatedProducts(product.categoryId, product.id, 3);
  const out = product.stock <= 0;

  return (
    <div className="container-shop py-10">
      <nav className="flex flex-wrap items-center gap-2 text-xs text-ink-400" aria-label="مسیر صفحه">
        <Link href="/" className="transition-colors hover:text-blush-600">خانه</Link>
        <span>/</span>
        <Link href="/shop" className="transition-colors hover:text-blush-600">فروشگاه</Link>
        <span>/</span>
        <Link href={`/shop?cat=${product.categorySlug}`} className="transition-colors hover:text-blush-600">
          {product.categoryName}
        </Link>
        <span>/</span>
        <span className="font-bold text-ink-700">{product.name}</span>
      </nav>

      <div className="mt-6 grid items-start gap-10 lg:grid-cols-2">
        <div className="relative overflow-hidden rounded-[1.7rem] border border-cream-200 bg-cream-100 shadow-sm">
          <img
            src={product.image}
            alt={product.name}
            className="aspect-[4/5] w-full object-cover"
          />
          <div className="absolute top-4 start-4 flex flex-col items-start gap-2">
            {product.salePrice !== null && (
              <span className="badge-sale px-3 py-1.5 text-sm">
                {faNum(discountPercent(product.price, product.salePrice))}٪ تخفیف
              </span>
            )}
            {product.isNew && <span className="badge-new px-3 py-1.5 text-sm">جدید</span>}
          </div>
          {out && (
            <div className="absolute inset-0 flex items-center justify-center bg-cream-50/70 backdrop-blur-[2px]">
              <span className="rounded-full bg-ink-900 px-6 py-3 font-bold text-cream-50">ناموجود</span>
            </div>
          )}
        </div>

        <div>
          <Link
            href={`/shop?cat=${product.categorySlug}`}
            className="inline-flex rounded-full bg-blush-50 px-3.5 py-1.5 text-xs font-bold text-blush-600 transition-colors hover:bg-blush-600 hover:text-white"
          >
            {product.categoryName}
          </Link>
          <h1 className="mt-3 text-3xl font-black leading-snug tracking-tight sm:text-4xl">
            {product.name}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <Stars rating={product.rating} reviews={product.reviews} size="h-4.5 w-4.5" />
            <span className="text-xs text-ink-400">
              کد کالا: <span dir="ltr" className="font-bold text-ink-700">ZH-{1000 + product.id}</span>
            </span>
          </div>

          <div className="mt-5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-cream-200">
            <Price price={product.price} salePrice={product.salePrice} size="lg" />
            {!out && (
              <p className="mt-2 flex items-center gap-1.5 text-xs font-bold text-emerald-600">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                موجود در انبار — آماده ارسال
              </p>
            )}
          </div>

          <p className="mt-5 leading-8 text-ink-500">{product.description}</p>

          <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
            {product.features.map((f) => (
              <li key={f} className="flex items-start gap-2 text-sm leading-6 text-ink-700">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blush-50 text-blush-600">
                  <IconCheck className="h-3 w-3" />
                </span>
                {f}
              </li>
            ))}
          </ul>

          <div className="mt-7 border-t border-cream-200 pt-6">
            <AddToCart product={product} />
          </div>

          <div className="mt-7 grid grid-cols-3 gap-3">
            {[
              { icon: IconTruck, t: "ارسال ۱ تا ۴ روز", d: "پست پیشتاز" },
              { icon: IconRefresh, t: "۷ روز بازگشت", d: "بدون قید و شرط" },
              { icon: IconShield, t: "اصالت کالا", d: "تضمین ژاو" },
            ].map((x) => (
              <div key={x.t} className="card flex flex-col items-center gap-1.5 p-3.5 text-center">
                <x.icon className="h-5.5 w-5.5 text-blush-600" />
                <p className="text-xs font-extrabold">{x.t}</p>
                <p className="text-[10px] text-ink-400">{x.d}</p>
              </div>
            ))}
          </div>

          <div className="mt-7 space-y-3">
            <details className="card group px-5 py-4" open>
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-extrabold">
                جنس و نگهداری
                <IconChevronDown className="h-4 w-4 text-ink-400 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-3 border-t border-cream-200 pt-3 text-sm leading-7 text-ink-500">
                {product.details}
              </p>
            </details>
            <details className="card group px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-extrabold">
                ارسال و مرجوعی
                <IconChevronDown className="h-4 w-4 text-ink-400 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-3 border-t border-cream-200 pt-3 text-sm leading-7 text-ink-500">
                ارسال رایگان برای خرید بالای ۲ میلیون تومان؛ در غیر این صورت ۸۹٬۰۰۰ تومان با پست
                پیشتاز. تا ۷ روز پس از تحویل، در صورت استفاده‌نشدن کالا و سالم بودن اتیکت، مرجوعی
                رایگان داریم.
              </p>
            </details>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <div className="mb-8">
            <p className="text-sm font-bold text-blush-600">شاید این‌ها را هم دوست داشته باشید</p>
            <h2 className="section-title mt-1">محصولات مشابه</h2>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}