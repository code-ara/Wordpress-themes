import Link from "next/link";
import { Award, ChevronLeft, Flame, Scissors, Users } from "lucide-react";
import { Countdown } from "@/components/countdown";
import { FeaturesStrip } from "@/components/footer";
import { HeroSlider } from "@/components/hero-slider";
import { ProductCard, ProductGrid } from "@/components/product-card";
import { SectionHeading, Stars } from "@/components/ui";
import { asset, toFaDigits } from "@/lib/format";
import { PostCard } from "@/components/post-card";
import { getPosts } from "@/lib/blog";
import { getCategoriesWithCounts, getHomeData, getRecentReviews } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [home, categories, testimonials, latestPosts] = await Promise.all([
    getHomeData(),
    getCategoriesWithCounts(),
    getRecentReviews(3),
    getPosts(3),
  ]);

  return (
    <>
      <HeroSlider />

      <section className="container-x relative z-10 -mt-10">
        <div className="rounded-2xl bg-white p-3 shadow-[0_20px_50px_rgba(0,0,0,0.08)]">
          <FeaturesStrip />
        </div>
      </section>

      <section className="container-x mt-20">
        <SectionHeading eyebrow="خرید بر اساس دسته‌بندی" title="دسته‌بندی محصولات" href="/shop" linkLabel="همه محصولات" />
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-5 lg:grid-cols-7">
          {categories.map((c) => (
            <Link key={c.slug} href={`/shop?category=${c.slug}`} className="group text-center">
              <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-stone-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset(c.image)}
                  alt={c.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent opacity-0 transition group-hover:opacity-100" />
              </div>
              <h3 className="mt-3 text-sm font-bold transition group-hover:text-brand-600">{c.name}</h3>
              <p className="mt-0.5 text-xs text-stone-500">{toFaDigits(c.count)} محصول</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="container-x mt-20">
        <SectionHeading eyebrow="تازه‌های کالکشن" title="جدیدترین محصولات" href="/shop" />
        <ProductGrid products={home.latest} />
      </section>

      <section className="container-x mt-20 grid gap-6 md:grid-cols-2">
        <Link href="/shop?category=suits" className="group relative block h-72 overflow-hidden rounded-2xl sm:h-80">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={asset("/images/hero-2.jpg")}
            alt="کالکشن کت و شلوار"
            className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-linear-to-l from-black/75 via-black/30 to-transparent" />
          <div className="relative flex h-full flex-col justify-center p-8 text-white sm:p-10">
            <span className="text-xs font-bold tracking-widest text-brand-300">آراد تیلورینگ</span>
            <h3 className="mt-3 text-2xl font-black sm:text-3xl">کالکشن کت و شلوار رسمی</h3>
            <p className="mt-2 max-w-xs text-sm text-stone-200">دوخت دستی، پارچه‌های فاستونی و برش‌های مدرن</p>
            <span className="mt-6 inline-flex w-fit items-center gap-1 border-b border-white pb-1 text-sm font-semibold">
              مشاهده کالکشن
              <ChevronLeft size={16} className="transition group-hover:-translate-x-1" />
            </span>
          </div>
        </Link>
        <Link href="/shop?category=accessories" className="group relative block h-72 overflow-hidden rounded-2xl sm:h-80">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={asset("/images/promo-accessories.jpg")}
            alt="اکسسوری مردانه"
            className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-linear-to-l from-black/75 via-black/30 to-transparent" />
          <div className="relative flex h-full flex-col justify-center p-8 text-white sm:p-10">
            <span className="text-xs font-bold tracking-widest text-brand-300">جزئیات لوکس</span>
            <h3 className="mt-3 text-2xl font-black sm:text-3xl">اکسسوری‌های چرم و ساعت</h3>
            <p className="mt-2 max-w-xs text-sm text-stone-200">کامل‌کننده استایل یک جنتلمن واقعی</p>
            <span className="mt-6 inline-flex w-fit items-center gap-1 border-b border-white pb-1 text-sm font-semibold">
              خرید اکسسوری
              <ChevronLeft size={16} className="transition group-hover:-translate-x-1" />
            </span>
          </div>
        </Link>
      </section>

      {home.onSale.length > 0 && (
        <section className="mt-20 bg-ink py-16">
          <div className="container-x">
            <div className="mb-10 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className="mb-2 flex items-center gap-2 text-sm font-bold text-brand-300">
                  <Flame size={18} className="text-red-500" />
                  پیشنهاد شگفت‌انگیز امروز
                </p>
                <h2 className="text-2xl font-extrabold text-white sm:text-3xl">تخفیف‌های ویژه آراد</h2>
                <p className="mt-2 text-sm text-stone-400">فرصت محدود! این قیمت‌ها فقط تا پایان امروز معتبر هستند.</p>
              </div>
              <Countdown />
            </div>
            <div className="rounded-2xl bg-white p-4 sm:p-6">
              <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
                {home.onSale.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
              <div className="mt-8 text-center">
                <Link href="/shop?sale=1" className="btn btn-dark px-8">
                  مشاهده همه تخفیف‌ها
                  <ChevronLeft size={16} />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="container-x mt-20">
        <SectionHeading eyebrow="انتخاب مشتریان" title="پرفروش‌ترین‌ها" href="/shop?sort=popular" />
        <ProductGrid products={home.bestSellers} />
      </section>

      <section className="container-x mt-24">
        <div className="grid items-center gap-10 overflow-hidden rounded-3xl bg-cream lg:grid-cols-2">
          <div className="relative h-80 lg:h-full lg:min-h-[480px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset("/images/hero-1.jpg")} alt="فروشگاه آراد" className="absolute inset-0 h-full w-full object-cover" />
          </div>
          <div className="p-8 sm:p-12">
            <p className="text-xs font-bold tracking-[0.2em] text-brand-600">داستان آراد</p>
            <h2 className="mt-3 text-2xl font-black leading-[1.5] sm:text-4xl sm:leading-[1.4]">
              بیش از یک دهه همراهی
              <br />
              با آقایان خوش‌پوش ایرانی
            </h2>
            <p className="mt-5 leading-8 text-stone-600">
              آراد از یک بوتیک کوچک در خیابان ولیعصر شروع شد؛ با این باور که هر مردی شایسته پوشیدن لباسی است که با آن
              احساس اعتمادبه‌نفس کند. امروز با همکاری بهترین تولیدکنندگان و خیاطان، پوشاکی را ارائه می‌دهیم که کیفیت، دوام
              و شیک‌پوشی را یک‌جا دارد.
            </p>
            <div className="mt-8 grid grid-cols-3 gap-4">
              {[
                { icon: Award, value: "۱۵+", label: "سال تجربه" },
                { icon: Users, value: "۲۰هزار+", label: "مشتری راضی" },
                { icon: Scissors, value: "۳۰۰+", label: "مدل محصول" },
              ].map((s) => (
                <div key={s.label} className="rounded-xl bg-white p-4 text-center">
                  <s.icon size={22} className="mx-auto text-brand-600" />
                  <p className="mt-2 text-xl font-black">{s.value}</p>
                  <p className="text-xs text-stone-500">{s.label}</p>
                </div>
              ))}
            </div>
            <Link href="/about" className="btn btn-dark mt-8 px-8">
              بیشتر بدانید
            </Link>
          </div>
        </div>
      </section>

      {latestPosts.length > 0 && (
        <section className="container-x mt-24">
          <SectionHeading eyebrow="مجله استایل آراد" title="راهنمای خوش‌پوشی" href="/blog" linkLabel="همه مطالب" />
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {latestPosts.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        </section>
      )}

      {testimonials.length > 0 && (
        <section className="container-x mt-24">
          <SectionHeading eyebrow="نظر مشتریان" title="آن‌ها به آراد اعتماد کردند" />
          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <figure key={t.id} className="relative rounded-2xl border border-stone-200 bg-white p-7">
                <span className="absolute end-6 top-2 font-serif text-7xl leading-none text-brand-100">”</span>
                <Stars rating={t.rating} />
                <blockquote className="relative mt-4 leading-8 text-stone-700">{t.comment}</blockquote>
                <figcaption className="mt-5 flex items-center gap-3 border-t border-stone-100 pt-5">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ink text-sm font-bold text-white">
                    {t.name.charAt(0)}
                  </span>
                  <span>
                    <span className="block text-sm font-bold">{t.name}</span>
                    <Link href={`/product/${t.productSlug}`} className="text-xs text-stone-500 hover:text-brand-600">
                      خریدار «{t.productName}»
                    </Link>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
