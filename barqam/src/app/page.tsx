import Link from "next/link";
import { Countdown } from "@/components/Countdown";
import {
  BoltIcon,
  CardIcon,
  CATEGORY_ICONS,
  ChevronLeft,
  ClockIcon,
  StarIcon,
  ToolIcon,
  TruckIcon,
} from "@/components/icons";
import { ProductCard } from "@/components/ProductCard";
import { ProductRail } from "@/components/ProductRail";
import { Rating, SectionHeading } from "@/components/ui";
import { formatNumber } from "@/lib/format";
import {
  getBestSellers,
  getDeals,
  getFeatured,
  getNewArrivals,
  listCategories,
  listPosts,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

const px = (id: number, w = 1200) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

const HERO_IMG = px(7546323, 1100);
const HERO_IMG_2 = px(6020432, 700);

const BRANDS = [
  "اسنوا",
  "سامسونگ",
  "ال‌جی",
  "بوش",
  "پاکشوما",
  "جی‌پلاس",
  "دوو",
  "شیائومی",
  "فیلیپس",
  "پارس خزر",
  "الکترواستیل",
  "بوتان",
  "ایران‌رادیاتور",
  "کرشر",
  "براون",
  "تی‌سی‌ال",
];

const STEPS = [
  {
    icon: BoltIcon,
    title: "انتخاب با مشاوره تخصصی",
    text: "کارشناسان برقام بر اساس متراژ، تعداد نفرات و بودجه، مدل مناسب را پیشنهاد می‌دهند.",
  },
  {
    icon: CardIcon,
    title: "پرداخت امن یا اقساطی",
    text: "پرداخت اینترنتی، اقساط ۱۲ تا ۳۶ ماهه با چک صیادی و پرداخت در محل برای تهران و کرج.",
  },
  {
    icon: TruckIcon,
    title: "ارسال بیمه‌شده سراسری",
    text: "باربری اختصاصی لوازم سنگین با بیمه کامل محموله و هماهنگی ساعت تحویل.",
  },
  {
    icon: ToolIcon,
    title: "نصب و راه‌اندازی در محل",
    text: "تکنسین‌های رسمی، نصب کولر گازی، پکیج و لباسشویی را در کمتر از ۴۸ ساعت انجام می‌دهند.",
  },
];

const TESTIMONIALS = [
  {
    name: "سارا محمدی",
    city: "تهران",
    rating: 5,
    text: "یخچال ساید بای ساید را با باربری اختصاصی فرستادند. بسته‌بندی عالی بود و تکنسین همان روز نصب و تراز کرد. قیمت هم از بازار پایین‌تر بود.",
    product: "یخچال ساید بای ساید سامسونگ RS62",
  },
  {
    name: "امیر حسینی",
    city: "کرج",
    rating: 4,
    text: "لباسشویی پاکشوما را اقساطی خریدم. روند اعتبارسنجی شفاف بود و پیامک هر مرحله ارسال شد. فقط کاش دفترچه فارسی هم داخل جعبه بود.",
    product: "ماشین لباسشویی پاکشوما ۹ کیلوگرم",
  },
  {
    name: "نگار شریفی",
    city: "اهواز",
    rating: 5,
    text: "کولر گازی ۲۴۰۰۰ را برای پذیرایی ۵۰ متری گرفتم. مشاوره تلفنی دقیق بود و نصب با لوله‌کشی استاندارد انجام شد. تابستان امسال را راحت گذراندیم.",
    product: "کولر گازی اسپلیت ایران‌رادیاتور",
  },
];

export default async function HomePage() {
  const [categories, deals, bestSellers, featured, newArrivals, posts] =
    await Promise.all([
      listCategories(),
      getDeals(8),
      getBestSellers(10),
      getFeatured(8),
      getNewArrivals(8),
      listPosts(),
    ]);

  const totalProducts = categories.reduce((s, c) => s + c.count, 0);

  return (
    <div className="pb-4">
      {/* ── قهرمان ─────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-brand-950">
        <div className="absolute inset-0 grid-noise opacity-40" aria-hidden />
        <div
          className="absolute -left-40 top-0 h-[26rem] w-[26rem] rounded-full bg-brand-600/30 blur-[110px]"
          aria-hidden
        />
        <div
          className="absolute -bottom-10 -right-24 h-72 w-72 rounded-full bg-accent-500/20 blur-[90px]"
          aria-hidden
        />
        <div className="container-x relative grid items-center gap-10 py-12 lg:grid-cols-[1.02fr_1fr] lg:py-16">
          <div className="animate-fade-up">
            <span className="chip mb-5 bg-accent-400/15 text-accent-200 ring-1 ring-accent-400/30">
              <BoltIcon className="h-3.5 w-3.5" />
              جشنواره لوازم خانگی — تا ۲۵٪ تخفیف و نصب رایگان
            </span>
            <h1 className="text-3xl font-black leading-[1.35] text-sand-50 md:text-[2.7rem] md:leading-[1.3]">
              لوازم خانگی برقی اصل،
              <span className="text-accent-300"> با نصب تخصصی </span>
              و گارانتی واقعی
            </h1>
            <p className="mt-5 max-w-xl text-[14.5px] leading-8 text-sand-300">
              از یخچال فریزر و لباسشویی تا کولر گازی، پکیج دیواری، تلویزیون و خانه
              هوشمند؛ {formatNumber(totalProducts)} کالای اصل با قیمت شفاف، امکان
              خرید اقساطی تا ۳۶ ماه و ارسال بیمه‌شده به ۳۱ استان.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/products"
                className="btn btn-accent h-12 px-6 text-[15px] shadow-[0_16px_36px_-18px_rgba(229,154,42,0.9)]"
              >
                شروع خرید
                <ChevronLeft className="h-4 w-4" />
              </Link>
              <Link
                href="/products?sort=discount"
                className="btn h-12 border border-white/15 bg-white/8 px-6 text-[15px] text-sand-50 hover:bg-white/14"
              >
                تخفیف‌های امروز
              </Link>
              <Link
                href="/installment"
                className="btn h-12 px-4 text-[13.5px] text-accent-200 hover:text-accent-100"
              >
                محاسبه اقساط ←
              </Link>
            </div>

            <dl className="mt-9 grid max-w-2xl grid-cols-2 gap-x-6 gap-y-5 border-t border-white/10 pt-7 sm:grid-cols-4">
              {[
                { k: "کالای موجود", v: `${formatNumber(totalProducts)}+` },
                { k: "رضایت مشتریان", v: "۹۸٪" },
                { k: "سال تجربه", v: "۱۲" },
                { k: "پوشش ارسال", v: "۳۱ استان" },
              ].map((s) => (
                <div key={s.k}>
                  <dt className="text-[11.5px] text-sand-400">{s.k}</dt>
                  <dd className="mt-1 text-xl font-black text-sand-50 tabular-nums">
                    {s.v}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative animate-fade-up [animation-delay:120ms]">
            <div className="relative overflow-hidden rounded-[1.75rem] ring-1 ring-white/15">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={HERO_IMG}
                alt="پذیرایی مدرن با تلویزیون و لوازم خانگی برقی"
                className="h-[22rem] w-full object-cover lg:h-[27rem]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-950/80 via-brand-950/10 to-transparent" />
            </div>

            <div className="absolute -bottom-6 right-4 hidden w-56 animate-float rounded-2xl bg-white p-3.5 shadow-[0_24px_50px_-24px_rgba(7,28,26,0.7)] sm:block">
              <div className="flex items-center gap-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={HERO_IMG_2}
                  alt=""
                  className="h-12 w-12 rounded-xl object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate text-[12px] font-bold text-ink">
                    تلویزیون ۵۵ اینچ اسنوا
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-[11px] text-accent-600">
                    <StarIcon filled className="h-3 w-3" />
                    ۴.۵ از ۵ · ۱۲۸ نظر
                  </p>
                </div>
              </div>
              <p className="mt-2.5 border-t border-dashed border-sand-200 pt-2 text-[11px] text-ink-soft">
                فروش این هفته: <span className="font-bold text-brand-700">۴۳۱ دستگاه</span>
              </p>
            </div>

            <div className="absolute -left-3 top-6 hidden animate-float rounded-2xl bg-accent-400 px-4 py-3 text-brand-950 shadow-[0_20px_40px_-20px_rgba(229,154,42,0.95)] [animation-delay:1.4s] md:block">
              <p className="flex items-center gap-2 text-[12px] font-black">
                <TruckIcon className="h-4 w-4" />
                ارسال رایگان بالای ۲۰ میلیون
              </p>
              <p className="mt-0.5 text-[10.5px] font-semibold opacity-80">
                تحویل اکسپرس تهران: ۳ ساعت
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── دسته‌بندی‌ها ───────────────────────────────── */}
      <section className="container-x -mt-4 pt-10">
        <SectionHeading
          eyebrow="خرید بر اساس دسته"
          title="دسته‌بندی لوازم خانگی برقی"
          description="لوازم سنگین آشپزخانه و سالن، تجهیزات سرمایش و گرمایش، دستگاه‌های نظافت و گجت‌های هوشمند خانگی."
          href="/products"
        />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-7">
          {categories.map((c, i) => {
            const Icon = CATEGORY_ICONS[c.icon] ?? CATEGORY_ICONS.box;
            return (
              <Link
                key={c.id}
                href={`/products?category=${c.slug}`}
                className="group relative overflow-hidden rounded-2xl ring-1 ring-sand-200 transition hover:ring-brand-300"
              >
                <div className="relative h-36 md:h-40">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={c.image ?? ""}
                    alt={c.name}
                    loading={i > 2 ? "lazy" : "eager"}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-950/92 via-brand-950/45 to-brand-950/5" />
                  <span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-xl bg-white/15 text-accent-200 ring-1 ring-white/20 backdrop-blur">
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                </div>
                <div className="absolute inset-x-0 bottom-0 p-3">
                  <p className="text-[12.5px] font-bold leading-5 text-sand-50">
                    {c.name}
                  </p>
                  <p className="mt-0.5 text-[10.5px] text-sand-300">
                    {formatNumber(c.count)} کالا
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ── پیشنهاد شگفت‌انگیز ─────────────────────────── */}
      <section className="mt-16 overflow-hidden bg-gradient-to-l from-brand-900 via-brand-950 to-brand-900 py-12">
        <div className="container-x">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="mb-1.5 flex items-center gap-2 text-xs font-bold text-accent-300">
                <BoltIcon className="h-4 w-4" />
                فروش ویژه امروز
              </p>
              <h2 className="text-2xl font-extrabold text-sand-50 md:text-[1.7rem]">
                تخفیف‌های شگفت‌انگیز لوازم خانگی
              </h2>
              <p className="mt-2 max-w-xl text-[13px] leading-7 text-sand-300">
                این پیشنهادها تا پایان امروز اعتبار دارند. موجودی هر کالا محدود است و
                پس از اتمام، قیمت به حالت قبل بازمی‌گردد.
              </p>
            </div>
            <div className="flex flex-col items-start gap-3 md:items-end">
              <Countdown />
              <Link
                href="/products?sort=discount"
                className="btn bg-white/10 px-4 py-2 text-[13px] text-sand-50 ring-1 ring-white/15 hover:bg-white/16"
              >
                همه تخفیف‌ها
                <ChevronLeft className="h-4 w-4" />
              </Link>
            </div>
          </div>
          <ProductRail products={deals} />
        </div>
      </section>

      {/* ── پرفروش‌ها ──────────────────────────────────── */}
      <section className="container-x mt-14">
        <SectionHeading
          eyebrow="انتخاب مشتریان برقام"
          title="پرفروش‌ترین محصولات ماه"
          description="بر اساس تعداد سفارش تحویل‌شده در ۳۰ روز گذشته و امتیاز ثبت‌شده توسط خریداران."
          href="/products?sort=popular"
        />
        <ProductRail products={bestSellers} />
      </section>

      {/* ── بنرهای تبلیغاتی ────────────────────────────── */}
      <section className="container-x mt-14 grid gap-4 lg:grid-cols-2">
        <Link
          href="/installment"
          className="group relative overflow-hidden rounded-3xl bg-gradient-to-l from-accent-500 to-accent-300 p-7 text-brand-950 transition hover:shadow-[0_28px_60px_-32px_rgba(217,127,22,0.9)]"
        >
          <div
            className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-white/25 blur-2xl"
            aria-hidden
          />
          <span className="chip bg-brand-950/15">بدون ضامن، تا ۳۶ قسط</span>
          <h3 className="mt-4 text-xl font-black md:text-2xl">
            خرید اقساطی لوازم خانگی سنگین
          </h3>
          <p className="mt-2 max-w-md text-[13px] leading-7 text-brand-950/75">
            یخچال، لباسشویی، کولر گازی و پکیج را با پیش‌پرداخت ۳۰ درصد و اقساط ماهانه
            بخرید. محاسبه آنلاین، اعتبارسنجی یک‌روزه و ارسال رایگان.
          </p>
          <span className="btn mt-5 bg-brand-950 px-5 py-2.5 text-[13px] text-accent-200 transition group-hover:bg-brand-900">
            محاسبه قسط ماهانه
            <ChevronLeft className="h-4 w-4" />
          </span>
        </Link>

        <Link
          href="/contact"
          className="group relative overflow-hidden rounded-3xl bg-brand-900 p-7 text-sand-50 transition hover:shadow-[0_28px_60px_-32px_rgba(15,47,44,0.9)]"
        >
          <div
            className="absolute -bottom-14 -left-6 h-44 w-44 rounded-full bg-brand-500/30 blur-2xl"
            aria-hidden
          />
          <span className="chip bg-white/10 text-accent-200">خدمات پس از فروش</span>
          <h3 className="mt-4 text-xl font-black md:text-2xl">
            نصب، سرویس و تعمیر توسط تکنسین رسمی
          </h3>
          <p className="mt-2 max-w-md text-[13px] leading-7 text-sand-300">
            بیش از ۲۴۰ تکنسین مورد تأیید در ۳۱ استان؛ نصب کولر گازی و پکیج با لوله‌کشی
            استاندارد، سرویس دوره‌ای و تأمین قطعات اصلی.
          </p>
          <span className="btn mt-5 bg-accent-400 px-5 py-2.5 text-[13px] text-brand-950 transition group-hover:bg-accent-300">
            درخواست تکنسین
            <ChevronLeft className="h-4 w-4" />
          </span>
        </Link>
      </section>

      {/* ── محصولات ویژه ───────────────────────────────── */}
      <section className="container-x mt-14">
        <SectionHeading
          eyebrow="پیشنهاد کارشناسان"
          title="محصولات ویژه برقام"
          description="کالاهایی که تیم فنی ما پس از بررسی مصرف انرژی، کیفیت ساخت و خدمات گارانتی انتخاب کرده است."
          href="/products"
        />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {featured.map((p, i) => (
            <ProductCard key={p.id} product={p} priority={i < 2} />
          ))}
        </div>
      </section>

      {/* ── مراحل خرید ─────────────────────────────────── */}
      <section className="mt-16 bg-sand-100/80 py-12">
        <div className="container-x">
          <div className="mb-8 max-w-2xl">
            <p className="mb-1.5 text-xs font-bold text-accent-600">تجربه خرید از برقام</p>
            <h2 className="text-xl font-extrabold text-ink md:text-2xl">
              از انتخاب تا نصب، چهار مرحله کنار شما هستیم
            </h2>
          </div>
          <ol className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="card-soft relative p-5">
                <span className="absolute left-4 top-4 text-3xl font-black text-sand-200 tabular-nums">
                  {(i + 1).toLocaleString("fa-IR")}
                </span>
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-700">
                  <s.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-[14.5px] font-bold text-ink">{s.title}</h3>
                <p className="mt-2 text-[12.5px] leading-7 text-ink-soft">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── جدیدترین‌ها ────────────────────────────────── */}
      <section className="container-x mt-14">
        <SectionHeading
          eyebrow="تازه وارد انبار شد"
          title="جدیدترین محصولات"
          description="آخرین مدل‌های عرضه‌شده در بازار ایران که به انبار مرکزی برقام اضافه شده‌اند."
          href="/products?sort=newest"
        />
        <ProductRail products={newArrivals} />
      </section>

      {/* ── برندها ─────────────────────────────────────── */}
      <section className="mt-14 border-y border-sand-200 bg-white py-8">
        <div className="container-x">
          <p className="mb-5 text-center text-[12px] font-bold text-ink-soft">
            نمایندگان رسمی و گارانتی‌کنندگان معتبر
          </p>
          <div className="relative overflow-hidden" dir="ltr">
            <div className="flex w-max animate-marquee gap-3">
              {[...BRANDS, ...BRANDS].map((b, i) => (
                <span
                  key={`${b}-${i}`}
                  className="rounded-xl border border-sand-200 bg-sand-50 px-6 py-3 text-[13px] font-bold text-ink-soft"
                >
                  {b}
                </span>
              ))}
            </div>
            <div className="pointer-events-none absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-white to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-white to-transparent" />
          </div>
        </div>
      </section>

      {/* ── نظرات مشتریان ──────────────────────────────── */}
      <section className="container-x mt-14">
        <SectionHeading
          eyebrow="تجربه واقعی خریداران"
          title="مشتریان برقام چه می‌گویند؟"
        />
        <div className="grid gap-4 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <figure key={t.name} className="card-soft flex flex-col p-5">
              <div className="flex items-center gap-2">
                <Rating value={t.rating} size="md" />
                <span className="chip bg-emerald-50 text-emerald-700">خرید قطعی</span>
              </div>
              <blockquote className="mt-3 flex-1 text-[13px] leading-8 text-ink-soft">
                «{t.text}»
              </blockquote>
              <figcaption className="mt-4 border-t border-dashed border-sand-200 pt-3">
                <p className="text-[13px] font-bold text-ink">
                  {t.name} — {t.city}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-ink-soft">
                  <ClockIcon className="h-3.5 w-3.5 text-brand-400" />
                  {t.product}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ── مجله برقام ─────────────────────────────────── */}
      <section className="container-x mt-16">
        <SectionHeading
          eyebrow="مجله تخصصی"
          title="راهنمای خرید و نگهداری لوازم خانگی"
          href="/blog"
        />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {posts.slice(0, 4).map((p) => (
            <Link
              key={p.id}
              href={`/blog/${p.slug}`}
              className="card-soft group flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-[0_24px_48px_-30px_rgba(15,47,44,0.55)]"
            >
              <div className="relative h-40 overflow-hidden bg-sand-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.image}
                  alt={p.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <span className="chip absolute right-3 top-3 bg-white/92 text-brand-800">
                  {p.topic}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h3 className="line-clamp-2 text-[13.5px] font-bold leading-6 text-ink group-hover:text-brand-700">
                  {p.title}
                </h3>
                <p className="mt-2 line-clamp-3 flex-1 text-[12px] leading-6 text-ink-soft">
                  {p.excerpt}
                </p>
                <p className="mt-3 flex items-center gap-1.5 text-[11px] text-ink-soft/80">
                  <ClockIcon className="h-3.5 w-3.5" />
                  {formatNumber(p.readingMinutes)} دقیقه مطالعه
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
