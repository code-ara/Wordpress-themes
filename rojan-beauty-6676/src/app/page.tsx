import Image from "next/image";
import Link from "next/link";

import { DealOfTheDay } from "@/components/DealOfTheDay";
import { Hero } from "@/components/Hero";
import { ProductCard } from "@/components/ProductCard";
import { SectionTabs, type TabGroup } from "@/components/SectionTabs";
import { Rating } from "@/components/Rating";
import {
  ArrowLeft,
  DropIcon,
  GiftIcon,
  LeafIcon,
  ShieldIcon,
  SparkleIcon,
  StarIcon,
  TruckIcon,
} from "@/components/Icons";
import { testimonialSeeds } from "@/lib/catalog";
import { getCategories, getPosts, searchProducts } from "@/lib/queries";
import { toProductData } from "@/lib/types";
import { discountPercent, formatNumber, px } from "@/lib/utils";

export const dynamic = "force-dynamic";

const brands = [
  "L'ORÉAL",
  "MAC",
  "DIOR",
  "MAYBELLINE",
  "ESTÉE LAUDER",
  "BIODERMA",
  "THE ORDINARY",
  "CLINIQUE",
  "YVES ROCHER",
  "ARMANI",
  "GARNIER",
  "AMOUAGE",
];

export default async function HomePage() {
  const categories = await getCategories();
  const all = await searchProducts({ sort: "bestselling", perPage: 60 });
  const newest = await searchProducts({ sort: "newest", perPage: 8 });
  const discounted = await searchProducts({ sort: "discount", perPage: 12 });
  const posts = (await getPosts()).slice(0, 3);

  const products = all.items.map(toProductData);

  const deal =
    discounted.items
      .filter((item) => discountPercent(item.price, item.oldPrice) > 0)
      .sort(
        (a, b) =>
          discountPercent(b.price, b.oldPrice) - discountPercent(a.price, a.oldPrice),
      )[0] ?? products[0];

  const tabs: TabGroup[] = [
    { label: "پرفروش‌ترین‌ها", href: "/shop?sort=bestselling", products: products.slice(0, 8) },
    ...categories.slice(0, 4).map((category) => ({
      label: category.name,
      href: `/shop?category=${category.slug}`,
      products: products.filter((product) => product.categorySlug === category.slug).slice(0, 8),
    })),
  ].filter((tab) => tab.products.length > 0);

  const heroFeatured = products.find((product) => product.isBestseller) ?? products[0] ?? null;
  const newArrivals = newest.items.map(toProductData);

  return (
    <>
      <Hero featured={heroFeatured} />

      {/* نوار مزیت‌ها */}
      <section className="border-y border-plum-100 bg-white">
        <div className="container-x grid grid-cols-2 gap-4 py-6 lg:grid-cols-4">
          {[
            { icon: TruckIcon, title: "ارسال سریع", text: "تحویل اکسپرس تهران در کمتر از ۴ ساعت" },
            { icon: ShieldIcon, title: "ضمانت اصالت", text: "بچ‌کد قابل استعلام برای همه محصولات" },
            { icon: GiftIcon, title: "بسته‌بندی هدیه", text: "جعبه و کارت هدیه رایگان روی هر سفارش" },
            { icon: LeafIcon, title: "محصولات وگان", text: "بیش از ۶۰ محصول بدون تست حیوانی" },
          ].map((item) => (
            <div key={item.title} className="flex items-center gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600">
                <item.icon className="size-5.5" />
              </span>
              <div className="min-w-0">
                <p className="text-[13px] font-extrabold text-plum-900">{item.title}</p>
                <p className="mt-0.5 line-clamp-2 text-[11.5px] leading-5 text-plum-500">
                  {item.text}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* دسته‌بندی‌ها */}
      <section className="container-x py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="kicker">دسته‌بندی فروشگاه</p>
            <h2 className="section-title mt-2">هر چه برای زیبایی لازم داری</h2>
            <p className="mt-2 max-w-xl text-[13.5px] leading-7 text-plum-500">
              از روتین پوستی کامل تا آرایش مجلسی و رایحه‌های خاص؛ همه را دسته‌بندی‌شده و با فیلتر
              دقیق پیدا کن.
            </p>
          </div>
          <Link
            href="/shop"
            className="btn btn-ghost h-11 px-5 text-[13px]"
          >
            همه دسته‌بندی‌ها
            <ArrowLeft className="size-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          {categories.map((category, index) => {
            const count = products.filter(
              (product) => product.categorySlug === category.slug,
            ).length;
            return (
              <Link
                key={category.slug}
                href={`/shop?category=${category.slug}`}
                className="group relative overflow-hidden rounded-3xl border border-plum-100 bg-white shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift"
                style={{ animationDelay: `${index * 60}ms` }}
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden">
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className="object-cover transition duration-700 group-hover:scale-110"
                  />
                  <div
                    className="absolute inset-0 opacity-90 mix-blend-multiply transition group-hover:opacity-70"
                    style={{
                      background: `linear-gradient(to top, ${category.accent}f2, transparent 65%)`,
                    }}
                  />
                  <div className="absolute inset-x-0 bottom-0 p-4">
                    <p className="text-[15px] font-extrabold text-plum-950">{category.name}</p>
                    <p className="mt-0.5 text-[11.5px] font-semibold text-plum-700/80">
                      {formatNumber(count)} محصول
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {deal && <DealOfTheDay product={toProductData(deal)} />}

      {/* پرفروش‌ها با تب */}
      <section className="container-x py-14">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="kicker">محبوب‌ترین انتخاب‌ها</p>
            <h2 className="section-title mt-2">پرفروش‌های این فصل</h2>
          </div>
          <p className="text-[12.5px] font-semibold text-plum-500">
            بر اساس {formatNumber(products.reduce((sum, p) => sum + p.sold, 0))} فروش ثبت‌شده
          </p>
        </div>
        <SectionTabs tabs={tabs} />
      </section>

      {/* بنرهای تبلیغاتی */}
      <section className="container-x grid gap-5 pb-6 md:grid-cols-2">
        <Link
          href="/shop?category=skincare"
          className="group relative overflow-hidden rounded-[2rem] border border-plum-100"
        >
          <Image
            src={px(39378849, 1200, 700)}
            alt="روتین مراقبت پوست"
            width={1200}
            height={700}
            className="h-64 w-full object-cover transition duration-700 group-hover:scale-105 md:h-72"
          />
          <div className="absolute inset-0 bg-gradient-to-l from-plum-950/85 via-plum-950/45 to-transparent" />
          <div className="absolute inset-y-0 right-0 flex max-w-xs flex-col justify-center p-7 text-right">
            <span className="chip w-fit bg-white/15 text-cream-100 backdrop-blur">تا ۳۵٪ تخفیف</span>
            <h3 className="mt-3 text-2xl font-black leading-snug text-white">
              روتین پوستی‌ات را کامل کن
            </h3>
            <p className="mt-2 text-[12.5px] leading-6 text-cream-100/70">
              سرم، آبرسان و ضدآفتاب از برندهای معتبر جهانی
            </p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-bold text-brand-300">
              خرید محصولات پوست
              <ArrowLeft className="size-4 transition group-hover:-translate-x-1" />
            </span>
          </div>
        </Link>

        <Link
          href="/shop?category=perfume"
          className="group relative overflow-hidden rounded-[2rem] border border-plum-100"
        >
          <Image
            src={px(7703038, 1200, 700)}
            alt="ست عطر هدیه"
            width={1200}
            height={700}
            className="h-64 w-full object-cover transition duration-700 group-hover:scale-105 md:h-72"
          />
          <div className="absolute inset-0 bg-gradient-to-l from-brand-950/85 via-brand-950/45 to-transparent" />
          <div className="absolute inset-y-0 right-0 flex max-w-xs flex-col justify-center p-7 text-right">
            <span className="chip w-fit bg-white/15 text-cream-100 backdrop-blur">
              بسته‌بندی هدیه رایگان
            </span>
            <h3 className="mt-3 text-2xl font-black leading-snug text-white">
              رایحه‌ای که فراموش نمی‌شود
            </h3>
            <p className="mt-2 text-[12.5px] leading-6 text-cream-100/70">
              ادو پرفیوم‌های اصل با ماندگاری بالای ۸ ساعت
            </p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-bold text-gold-300">
              مشاهده عطرها
              <ArrowLeft className="size-4 transition group-hover:-translate-x-1" />
            </span>
          </div>
        </Link>
      </section>

      {/* جدیدترین‌ها */}
      <section className="container-x py-14">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="kicker">تازه‌های فروشگاه</p>
            <h2 className="section-title mt-2">به‌تازگی اضافه شده‌اند</h2>
          </div>
          <Link href="/shop?sort=newest" className="btn btn-ghost h-11 px-5 text-[13px]">
            همه جدیدها
            <ArrowLeft className="size-4" />
          </Link>
        </div>

        <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2">
          {newArrivals.map((product) => (
            <div
              key={product.slug}
              className="w-[15rem] shrink-0 snap-start sm:w-[16.5rem] md:w-[17.5rem]"
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </section>

      {/* برندها */}
      <section className="border-y border-plum-100 bg-white py-10">
        <p className="text-center text-[12px] font-bold tracking-[0.2em] text-plum-400">
          برندهای اصل و دارای نمایندگی
        </p>
        <div className="relative mt-6 overflow-hidden">
          <div className="animate-marquee flex w-max gap-10 px-5">
            {[...brands, ...brands].map((brand, index) => (
              <span
                key={`${brand}-${index}`}
                className="font-display whitespace-nowrap text-xl font-semibold tracking-wide text-plum-300 transition hover:text-brand-600"
              >
                {brand}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* چرا رُژان */}
      <section className="container-x py-16">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="relative order-2 lg:order-1">
            <Image
              src={px(5582621, 1000, 800)}
              alt="محصولات آرایشی رُژان"
              width={1000}
              height={800}
              className="aspect-[5/4] w-full rounded-[2rem] object-cover shadow-lift"
            />
            <div className="absolute -bottom-6 -left-2 hidden rounded-3xl bg-white p-4 shadow-lift sm:block">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-2xl bg-emerald-50 text-emerald-600">
                  <DropIcon className="size-5" />
                </span>
                <div>
                  <p className="text-[13px] font-black text-plum-900">تست درماتولوژیک</p>
                  <p className="text-[11px] text-plum-500">مناسب پوست‌های حساس</p>
                </div>
              </div>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <p className="kicker">چرا رُژان بیوتی؟</p>
            <h2 className="section-title mt-2">
              خرید لوازم آرایشی، بدون هیچ نگرانی از اصل بودن
            </h2>
            <p className="mt-4 text-[13.5px] leading-8 text-plum-600">
              ما مستقیماً از نمایندگان رسمی برندها تأمین می‌کنیم؛ هر قلم کالا پیش از ارسال کنترل
              کیفیت می‌شود و با بسته‌بندی ایمن و هدیه به دست شما می‌رسد.
            </p>

            <ul className="mt-7 space-y-4">
              {[
                {
                  icon: ShieldIcon,
                  title: "گارانتی بازگشت وجه تا ۷ روز",
                  text: "اگر محصول با توضیح صفحه مغایرت داشت، بدون پرسش وجه را برمی‌گردانیم.",
                },
                {
                  icon: SparkleIcon,
                  title: "مشاوره رایگان با کارشناس پوست",
                  text: "پیش از خرید، روتین مناسب نوع پوست و بودجه‌ات را پیشنهاد می‌دهیم.",
                },
                {
                  icon: TruckIcon,
                  title: "ارسال رایگان سفارش‌های بالای ۱٬۵۰۰٬۰۰۰ تومان",
                  text: "پوشش ارسال به تمام ۳۱ استان با رهگیری لحظه‌ای مرسوله.",
                },
              ].map((item) => (
                <li key={item.title} className="flex gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600">
                    <item.icon className="size-5" />
                  </span>
                  <div>
                    <p className="text-[14px] font-extrabold text-plum-900">{item.title}</p>
                    <p className="mt-1 text-[12.5px] leading-6 text-plum-500">{item.text}</p>
                  </div>
                </li>
              ))}
            </ul>

            <Link href="/about" className="btn btn-dark mt-8 h-12 px-6 text-[13px]">
              بیشتر درباره ما بدانید
            </Link>
          </div>
        </div>
      </section>

      {/* نظرات مشتریان */}
      <section className="bg-gradient-to-b from-brand-50/70 to-cream-50 py-16">
        <div className="container-x">
          <div className="mx-auto max-w-2xl text-center">
            <p className="kicker">تجربه مشتریان</p>
            <h2 className="section-title mt-2">رضایتی که هر روز بیشتر می‌شود</h2>
            <div className="mt-4 flex items-center justify-center gap-3">
              <Rating value={4.8} size="lg" />
              <span className="text-[13px] font-bold text-plum-700">
                ۴٫۸ از ۵ بر اساس {formatNumber(3240)} نظر
              </span>
            </div>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {testimonialSeeds.map((item) => (
              <figure
                key={item.name}
                className="card flex h-full flex-col p-5 transition hover:-translate-y-1 hover:shadow-lift"
              >
                <div className="flex items-center gap-1 text-gold-500">
                  {Array.from({ length: item.rating }).map((_, index) => (
                    <StarIcon key={index} className="size-4" filled />
                  ))}
                </div>
                <blockquote className="mt-3 flex-1 text-[13px] leading-7 text-plum-700">
                  «{item.text}»
                </blockquote>
                <figcaption className="mt-4 flex items-center gap-3 border-t border-plum-100 pt-4">
                  <span className="grid size-10 place-items-center rounded-full bg-brand-100 text-[13px] font-black text-brand-700">
                    {item.name.slice(0, 1)}
                  </span>
                  <span>
                    <span className="block text-[13px] font-extrabold text-plum-900">
                      {item.name}
                    </span>
                    <span className="block text-[11px] text-plum-400">{item.city}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* مجله زیبایی */}
      <section className="container-x py-16">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="kicker">مجله زیبایی رُژان</p>
            <h2 className="section-title mt-2">آخرین مقاله‌های آموزشی</h2>
          </div>
          <Link href="/blog" className="btn btn-ghost h-11 px-5 text-[13px]">
            همه مقاله‌ها
            <ArrowLeft className="size-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {posts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="card group overflow-hidden transition hover:-translate-y-1 hover:shadow-lift"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <Image
                  src={post.image}
                  alt={post.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition duration-700 group-hover:scale-105"
                />
                <span className="chip absolute right-3 top-3 bg-white/90 text-brand-700 backdrop-blur">
                  {post.topic}
                </span>
              </div>
              <div className="p-5">
                <h3 className="text-[15px] font-extrabold leading-7 text-plum-950 transition group-hover:text-brand-700">
                  {post.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-[12.5px] leading-6 text-plum-500">
                  {post.excerpt}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-plum-100 pt-3 text-[11.5px] text-plum-400">
                  <span>{post.author}</span>
                  <span>{post.readMinutes.toLocaleString("fa-IR")} دقیقه مطالعه</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
