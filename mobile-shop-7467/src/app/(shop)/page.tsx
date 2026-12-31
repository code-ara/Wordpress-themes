import Image from "next/image";
import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { faDigits } from "@/lib/format";
import { getCategories, getProducts } from "@/lib/queries";

export const dynamic = "force-dynamic";

const trustItems = [
  { icon: "🚚", title: "ارسال سریع", text: "تهران همان روز" },
  { icon: "🛡️", title: "گارانتی رسمی", text: "۱۸ ماه ضمانت" },
  { icon: "↩️", title: "۷ روز بازگشت", text: "بدون قید و شرط" },
  { icon: "💳", title: "پرداخت امن", text: "درگاه بانکی معتبر" },
];

const brands = ["اپل", "سامسونگ", "شیائومی", "گوگل", "انکر", "بیسوس"];

export default async function HomePage() {
  const [categories, featured, newest, discounted] = await Promise.all([
    getCategories(),
    getProducts({ featuredOnly: true, limit: 8, sort: "popular" }),
    getProducts({ limit: 8, sort: "newest" }),
    getProducts({ limit: 4, sort: "discount" }),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8">
      {/* Hero */}
      <section className="hero-gradient relative overflow-hidden rounded-[2rem] px-6 py-10 text-white sm:px-10 sm:py-14">
        <div className="relative z-10 grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
          <div className="animate-float-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold">
              🎉 جشنواره فروش ویژه پرچمداران
            </span>
            <h1 className="mt-5 text-3xl font-extrabold leading-[1.35] sm:text-5xl sm:leading-[1.3]">
              گوشی بعدی‌ات را با
              <span className="mx-2 bg-gradient-to-l from-accent-500 to-brand-400 bg-clip-text text-transparent">
                ضمانت اصالت
              </span>
              بخر
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-7 text-white/70 sm:text-base">
              بیش از ۱۶ مدل از جدیدترین پرچمداران و میان‌رده‌های بازار، با گارانتی رسمی، قیمت
              شفاف و ارسال سریع به سراسر ایران. مشاوره تخصصی خرید هم رایگان است.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/products"
                className="rounded-2xl bg-brand-500 px-6 py-3 text-sm font-bold text-white shadow-xl shadow-brand-700/40 transition hover:bg-brand-400"
              >
                مشاهده همه محصولات
              </Link>
              <Link
                href="/products?sort=discount"
                className="rounded-2xl border border-white/25 bg-white/5 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/15"
              >
                تخفیف‌های امروز 🔥
              </Link>
            </div>
            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 text-center">
              {[
                { value: "۱۶+", label: "مدل محصول" },
                { value: "۱۲ سال", label: "سابقه فروش" },
                { value: "۹۸٪", label: "رضایت مشتری" },
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-white/10 bg-white/5 py-3">
                  <dt className="text-lg font-extrabold text-white">{stat.value}</dt>
                  <dd className="mt-1 text-[11px] text-white/60">{stat.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative">
            <div className="absolute inset-6 rounded-full bg-brand-500/30 blur-3xl" />
            <div className="relative overflow-hidden rounded-[1.75rem] border border-white/15">
              <Image
                src="/images/hero-phones.jpg"
                alt="جدیدترین گوشی‌های موبایل"
                width={900}
                height={700}
                priority
                className="h-64 w-full object-cover sm:h-[22rem]"
              />
            </div>
            <div className="absolute -bottom-4 start-4 rounded-2xl border border-white/20 bg-ink-900/90 px-4 py-3 text-xs shadow-2xl backdrop-blur">
              <p className="font-bold text-white">ارسال رایگان</p>
              <p className="mt-0.5 text-white/60">برای خرید بالای ۱۰ میلیون تومان</p>
            </div>
          </div>
        </div>
      </section>

      {/* Trust bar */}
      <section className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {trustItems.map((item) => (
          <div
            key={item.title}
            className="flex items-center gap-3 rounded-2xl border border-ink-100 bg-white px-4 py-3"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-lg">
              {item.icon}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink-900">{item.title}</p>
              <p className="truncate text-[11px] text-ink-600/60">{item.text}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Categories */}
      <section className="mt-12">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-ink-900 sm:text-2xl">دسته‌بندی محصولات</h2>
            <p className="mt-1 text-xs text-ink-600/60">هرچه لازم داری، دسته‌بندی‌شده و مرتب</p>
          </div>
          <Link href="/products" className="text-xs font-semibold text-brand-600 hover:text-brand-700">
            مشاهده همه →
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/products?category=${category.slug}`}
              className="card-hover group relative overflow-hidden rounded-3xl border border-ink-100 bg-white p-5"
            >
              <div className="absolute -end-6 -top-6 h-24 w-24 rounded-full bg-brand-50 transition group-hover:bg-brand-100" />
              <div className="relative">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-ink-900 to-ink-700 text-xl">
                  {category.icon}
                </span>
                <p className="mt-4 text-sm font-bold text-ink-900">{category.name}</p>
                <p className="mt-1 line-clamp-2 text-[11px] leading-5 text-ink-600/60">
                  {category.description}
                </p>
                <p className="mt-3 text-[11px] font-semibold text-brand-600">
                  {faDigits(category.productCount)} محصول
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured products */}
      <section className="mt-14">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-ink-900 sm:text-2xl">
              پیشنهاد ویژه موبایل‌شاپ
            </h2>
            <p className="mt-1 text-xs text-ink-600/60">انتخاب کارشناسان ما از پرفروش‌ترین‌ها</p>
          </div>
          <Link
            href="/products?sort=popular"
            className="text-xs font-semibold text-brand-600 hover:text-brand-700"
          >
            همه پیشنهادها →
          </Link>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {featured.items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Installment banner */}
      <section className="mt-14 overflow-hidden rounded-[2rem] bg-gradient-to-l from-brand-700 via-brand-600 to-ink-900 px-6 py-8 text-white sm:px-10">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <p className="text-xs font-semibold text-white/70">خرید بدون دغدغه</p>
            <h3 className="mt-2 text-2xl font-extrabold sm:text-3xl">
              اقساط تا ۱۲ ماه، بدون کارمزد
            </h3>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/70">
              با چک صیادی یا کارت اعتباری بانکی، گوشی مورد علاقه‌ات را همین امروز تحویل بگیر و
              ماهانه پرداخت کن.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/products?category=mobile"
              className="rounded-2xl bg-white px-6 py-3 text-sm font-bold text-ink-900 transition hover:bg-ink-50"
            >
              مشاهده گوشی‌ها
            </Link>
            <a
              href="tel:02191002233"
              className="rounded-2xl border border-white/30 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10"
            >
              مشاوره تلفنی
            </a>
          </div>
        </div>
      </section>

      {/* Discounted + newest */}
      <section className="mt-14 grid gap-8 lg:grid-cols-[1fr_1.3fr]">
        <div className="rounded-3xl border border-rose-100 bg-rose-50/60 p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-extrabold text-ink-900">🔥 تخفیف‌های داغ</h3>
            <Link href="/products?sort=discount" className="text-[11px] font-semibold text-rose-600">
              بیشتر →
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {discounted.items.map((product) => {
              const price = product.salePrice ?? product.price;
              return (
                <Link
                  key={product.id}
                  href={`/products/${product.slug}`}
                  className="flex items-center gap-3 rounded-2xl bg-white p-3 transition hover:shadow-md"
                >
                  <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-ink-50">
                    <Image src={product.imageUrl} alt={product.name} fill sizes="64px" className="object-contain p-1" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-1 text-xs font-semibold text-ink-900">
                      {product.name}
                    </span>
                    <span className="mt-1 block text-[11px] text-ink-600/50">
                      {product.brand}
                    </span>
                    <span className="mt-1 block text-xs font-extrabold text-rose-600">
                      {new Intl.NumberFormat("fa-IR").format(price)} تومان
                    </span>
                  </span>
                  <span className="rounded-xl bg-rose-500 px-2 py-1 text-[10px] font-bold text-white">
                    {faDigits(Math.round(((product.price - price) / product.price) * 100))}٪
                  </span>
                </Link>
              );
            })}
          </div>
        </div>

        <div>
          <div className="flex items-end justify-between gap-4">
            <h3 className="text-lg font-extrabold text-ink-900 sm:text-xl">جدیدترین محصولات</h3>
            <Link href="/products?sort=newest" className="text-[11px] font-semibold text-brand-600">
              مشاهده همه →
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {newest.items.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Brands */}
      <section className="mt-14 rounded-3xl border border-ink-100 bg-white p-6">
        <p className="text-center text-xs font-semibold text-ink-600/60">
          نمایندگی و فروش برندهای معتبر جهان
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {brands.map((brand) => (
            <Link
              key={brand}
              href={`/products?brand=${encodeURIComponent(brand)}`}
              className="rounded-2xl bg-ink-50 px-6 py-3 text-sm font-bold text-ink-700 transition hover:bg-brand-50 hover:text-brand-700"
            >
              {brand}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
