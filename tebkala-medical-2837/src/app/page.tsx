import React from "react";
import Link from "next/link";
import { db } from "@/db";
import { categories, posts, products } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { asc, desc, eq, sql } from "drizzle-orm";
import ProductCard from "@/components/ProductCard";
import FlashSaleTimer from "@/components/FlashSaleTimer";
import { formatDateFa, toPersianDigits } from "@/lib/format";
import {
  Activity,
  Wind,
  Droplet,
  Accessibility,
  Stethoscope,
  ShieldPlus,
  ArrowLeft,
  ShieldCheck,
  Truck,
  BadgeCheck,
  Flame,
  Building2,
  BookOpen,
  Clock,
  Tag,
} from "lucide-react";

export const dynamic = "force-dynamic";

function renderCategoryIcon(name: string) {
  const cls = "w-6 h-6";
  switch (name) {
    case "Activity":
      return <Activity className={cls} />;
    case "Wind":
      return <Wind className={cls} />;
    case "Droplet":
      return <Droplet className={cls} />;
    case "Accessibility":
      return <Accessibility className={cls} />;
    case "Stethoscope":
      return <Stethoscope className={cls} />;
    default:
      return <ShieldPlus className={cls} />;
  }
}

export default async function HomePage() {
  await ensureSeeded();

  const categoryRows = await db
    .select({
      id: categories.id,
      name: categories.name,
      slug: categories.slug,
      description: categories.description,
      icon: categories.icon,
      productCount: sql<number>`count(${products.id})::int`,
    })
    .from(categories)
    .leftJoin(products, eq(products.categoryId, categories.id))
    .groupBy(categories.id)
    .orderBy(asc(categories.sortOrder));

  const flashSaleProducts = await db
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
      isFlashSale: products.isFlashSale,
    })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(eq(products.isFlashSale, true))
    .orderBy(desc(products.salesCount))
    .limit(4);

  const featuredProducts = await db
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
      isFlashSale: products.isFlashSale,
    })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .orderBy(desc(products.isFeatured), desc(products.salesCount))
    .limit(8);

  const latestPosts = await db
    .select()
    .from(posts)
    .orderBy(desc(posts.publishedAt))
    .limit(3);

  return (
    <div className="space-y-14 pb-8">
      {/* 1. Clinical Hero Showcase */}
      <section className="bg-gradient-to-b from-white via-teal-50/40 to-[#F8FAFC] border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold">
                <BadgeCheck className="w-4 h-4 text-teal-600" />
                <span>نمایندگی رسمی برندهای امرن، بیورر، لیتمن و آکیوچک</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-black text-slate-900 leading-[1.35]">
                تجهیزات پزشکی استاندارد،{" "}
                <span className="text-teal-700">دقیق و دارای مجوز رسمی</span>{" "}
                برای منزل و کلینیک
              </h1>

              <p className="text-slate-600 text-sm sm:text-base leading-8 max-w-xl">
                در فروشگاه تخصصی <strong>طب‌کالا</strong> تمامی دستگاه‌های تشخیصی،
                تنفسی، ارتوپدی و ملزومات مصرفی با کد اصالت اداره کل تجهیزات
                پزشکی (IMED)، گارانتی معتبر شرکتی و ارسال ایمن به سراسر ایران
                عرضه می‌شوند.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/shop"
                  className="px-6 py-3.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm inline-flex items-center gap-2 shadow-lg shadow-teal-700/20 transition-all"
                >
                  <span>مشاهده همه کالاهای پزشکی</span>
                  <ArrowLeft className="w-4 h-4" />
                </Link>
                <Link
                  href="/shop?onSale=true"
                  className="px-5 py-3.5 rounded-xl bg-white hover:bg-red-50 text-red-600 border border-red-200 font-bold text-sm inline-flex items-center gap-2 transition-colors"
                >
                  <Flame className="w-4 h-4" />
                  <span>پیشنهادهای شگفت‌انگیز</span>
                </Link>
              </div>

              {/* Trust Mini Pills */}
              <div className="pt-4 grid grid-cols-3 gap-3 max-w-lg border-t border-slate-200/80">
                <div className="flex items-center gap-2 text-xs text-slate-700 font-semibold">
                  <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0" />
                  <span>ضمانت ۱۰۰٪ اصالت</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-700 font-semibold">
                  <Truck className="w-4 h-4 text-sky-600 shrink-0" />
                  <span>ارسال رایگان بالای ۳م</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-700 font-semibold">
                  <Tag className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>کد تخفیف: TEB10</span>
                </div>
              </div>
            </div>

            {/* Hero Visual */}
            <div className="lg:col-span-6">
              <div className="relative rounded-3xl overflow-hidden bg-white border border-slate-200/80 shadow-[0_20px_50px_rgba(15,118,110,0.12)]">
                <img
                  src="/images/hero-medical.jpg"
                  alt="تجهیزات تخصصی پزشکی طب‌کالا"
                  className="w-full h-[300px] sm:h-[380px] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/65 via-transparent to-transparent" />

                {/* Bottom Overlay Stat Cards */}
                <div className="absolute bottom-4 right-4 left-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="bg-white/95 backdrop-blur-md rounded-2xl px-4 py-2.5 shadow-lg border border-white/60">
                    <div className="text-[11px] text-slate-500 font-medium">
                      رضایت پزشکان و مشتریان
                    </div>
                    <div className="text-base font-black text-teal-800">
                      ۴.۹ از ۵ • بیش از ۱۲,۰۰۰ سفارش
                    </div>
                  </div>
                  <Link
                    href="/track-order"
                    className="bg-teal-700/95 hover:bg-teal-800 backdrop-blur-md text-white rounded-2xl px-4 py-2.5 text-xs font-bold shadow-lg transition-colors"
                  >
                    پیگیری آنلاین مرسوله ←
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Medical Categories Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900">
              دسته‌بندی تخصصی کالای پزشکی
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              دسترسی سریع به تجهیزات خانگی، مطبی و ملزومات مصرفی استاندارد
            </p>
          </div>
          <Link
            href="/shop"
            className="text-xs sm:text-sm font-bold text-teal-700 hover:text-teal-800 inline-flex items-center gap-1 shrink-0"
          >
            <span>همه دسته‌ها</span>
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categoryRows.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className="group bg-white rounded-2xl border border-slate-200/80 hover:border-teal-400 p-4 text-center flex flex-col items-center justify-center gap-3 hover:shadow-md transition-all"
            >
              <div className="w-14 h-14 rounded-2xl bg-teal-50 text-teal-700 group-hover:bg-teal-700 group-hover:text-white flex items-center justify-center transition-colors">
                {renderCategoryIcon(cat.icon)}
              </div>
              <div>
                <h3 className="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-teal-800 leading-snug">
                  {cat.name}
                </h3>
                <span className="inline-block mt-1.5 text-[11px] font-medium text-slate-400">
                  {toPersianDigits(cat.productCount)} کالا
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Amazing Offers / Flash Sale Banner */}
      {flashSaleProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="rounded-3xl bg-gradient-to-l from-teal-900 via-teal-800 to-sky-900 p-5 sm:p-7 shadow-xl shadow-teal-900/15">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-white/15 text-amber-300 flex items-center justify-center shrink-0">
                  <Flame className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-white">
                    پیشنهادهای شگفت‌انگیز طب‌کالا
                  </h2>
                  <p className="text-xs sm:text-sm text-teal-100/90 mt-0.5">
                    تخفیف‌های محدود روی پرفروش‌ترین دستگاه‌های تشخیصی و تنفسی
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                <FlashSaleTimer />
                <Link
                  href="/shop?onSale=true"
                  className="px-4 py-2 rounded-xl bg-white text-teal-900 hover:bg-teal-50 text-xs font-extrabold transition-colors inline-flex items-center gap-1"
                >
                  <span>مشاهده همه</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {flashSaleProducts.map((product) => (
                <ProductCard key={product.id} product={product} compact />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Featured Products Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900">
              پرفروش‌ترین و منتخب‌ترین محصولات
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              انتخاب پزشکان، کلینیک‌ها و خانواده‌ها با ضمانت اصالت و کالیبراسیون
            </p>
          </div>
          <Link
            href="/shop"
            className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:border-teal-400 text-xs sm:text-sm font-bold text-slate-700 hover:text-teal-700 inline-flex items-center gap-1.5 transition-colors shrink-0"
          >
            <span>ورود به فروشگاه کامل</span>
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 5. B2B Clinic & Coupon Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-sm">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 text-sky-700 text-xs font-bold">
                <Building2 className="w-3.5 h-3.5" />
                <span>فروش سازمانی و تجهیز مطب</span>
              </div>
              <h3 className="text-xl font-black text-slate-900">
                تجهیز کامل مطب، درمانگاه و کلینیک با فاکتور رسمی
              </h3>
              <p className="text-sm text-slate-600 leading-7">
                برای خریدهای سازمانی و بیمارستانی بالای ۱۰ میلیون تومان از کد
                تخفیف <strong className="text-teal-700">CLINIC15</strong> با
                ۱۵٪ تخفیف ویژه و امکان ثبت شناسه ملی در صفحه تسویه حساب استفاده
                کنید.
              </p>
            </div>
            <Link
              href="/shop?category=clinic-equipment"
              className="px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shrink-0 transition-colors"
            >
              تجهیزات مطب و معاینه ←
            </Link>
          </div>

          <div className="lg:col-span-5 rounded-3xl bg-teal-50 border border-teal-200/80 p-6 sm:p-8 flex flex-col justify-between gap-4">
            <div>
              <div className="text-xs font-bold text-teal-700 mb-1">
                کدهای تخفیف فعال ووکامرس طب‌کالا
              </div>
              <h3 className="text-lg font-black text-slate-900">
                در صفحه تسویه حساب اعمال کنید:
              </h3>
            </div>
            <div className="space-y-2.5">
              <div className="bg-white rounded-xl px-4 py-2.5 border border-teal-200/70 flex items-center justify-between text-xs">
                <span className="text-slate-700 font-medium">
                  ۱۰٪ تخفیف خرید اول (بالای ۱ میلیون)
                </span>
                <span className="font-mono font-extrabold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-lg">
                  TEB10
                </span>
              </div>
              <div className="bg-white rounded-xl px-4 py-2.5 border border-teal-200/70 flex items-center justify-between text-xs">
                <span className="text-slate-700 font-medium">
                  ۲۰۰ هزار تومان تخفیف (بالای ۲ میلیون)
                </span>
                <span className="font-mono font-extrabold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-lg">
                  MED200
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. WordPress Health Magazine / Blog */}
      {latestPosts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-teal-700 text-xs font-bold mb-1">
                <BookOpen className="w-4 h-4" />
                <span>وبلاگ وردپرسی سلامت</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                مجله تخصصی سلامت و راهنمای خرید
              </h2>
            </div>
            <Link
              href="/blog"
              className="text-xs sm:text-sm font-bold text-teal-700 hover:text-teal-800 inline-flex items-center gap-1 shrink-0"
            >
              <span>مشاهده همه مقالات</span>
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {latestPosts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group bg-white rounded-2xl border border-slate-200/80 hover:border-teal-300 overflow-hidden flex flex-col hover:shadow-md transition-all"
              >
                <div className="h-48 bg-slate-50 p-4 flex items-center justify-center overflow-hidden relative">
                  <img
                    src={post.imageUrl}
                    alt={post.title}
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-teal-700/90 text-white text-[11px] font-bold">
                    {post.category}
                  </span>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-teal-700 transition-colors leading-7 line-clamp-2">
                    {post.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-6 mt-2.5 line-clamp-3">
                    {post.excerpt}
                  </p>
                  <div className="mt-auto pt-4 flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-100">
                    <span>{formatDateFa(post.publishedAt)}</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {toPersianDigits(post.readTimeMinutes)} دقیقه مطالعه
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
