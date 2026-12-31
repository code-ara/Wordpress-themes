import Link from "next/link";
import { Countdown } from "@/components/countdown";
import {
  IconArrowLeft,
  IconCard,
  IconCheck,
  IconChevronDown,
  IconInstagram,
  IconRefresh,
  IconScissors,
  IconShield,
  IconSparkle,
  IconTruck,
} from "@/components/icons";
import { NewsletterForm } from "@/components/newsletter-form";
import { ProductCard } from "@/components/product-card";
import { Stars } from "@/components/stars";
import { getCategoriesWithCounts, listProducts } from "@/lib/queries";
import { faNum } from "@/lib/utils";

export const dynamic = "force-dynamic";

const trustItems = [
  { icon: IconTruck, title: "ارسال سریع و مطمئن", desc: "تهران ۱ روزه، سراسر کشور ۲ تا ۴ روز" },
  { icon: IconShield, title: "ضمانت اصالت کالا", desc: "دوخت و پارچهٔ تضمین‌شدهٔ ژاو" },
  { icon: IconRefresh, title: "۷ روز بازگشت کالا", desc: "بدون قید و شرط، با احترام" },
  { icon: IconCard, title: "پرداخت امن", desc: "درگاه بانکی یا پرداخت در محل" },
];

const testimonials = [
  {
    name: "نگار",
    city: "تهران",
    text: "مانتوی کتی دقیقاً همان چیزی بود که می‌خواستم؛ دوخت تمیز و پارچهٔ عالی. بسته‌بندی هم مثل هدیه بود.",
  },
  {
    name: "مریم",
    city: "شیراز",
    text: "شال بته‌جقه از عکسش هم قشنگ‌تر است. ارسال سریع بود و پشتیبانی با حوصله راهنمایی‌ام کرد.",
  },
  {
    name: "الهام",
    city: "اصفهان",
    text: "پیراهن ساتن رز را برای سالگرد ازدواجم گرفتم؛ همه پرسیدند از کجا خریده‌ای! کیفیت واقعاً مثال‌زدنی است.",
  },
];

const faqs = [
  {
    q: "هزینه و زمان ارسال چقدر است؟",
    a: "ارسال برای خرید بالای ۲ میلیون تومان رایگان است؛ در غیر این صورت ۸۹٬۰۰۰ تومان با پست پیشتاز محاسبه می‌شود. سفارش‌های تهران در ۱ روز کاری و سایر شهرها در ۲ تا ۴ روز کاری تحویل می‌شوند.",
  },
  {
    q: "شرایط بازگشت کالا چیست؟",
    a: "تا ۷ روز پس از تحویل، در صورت استفاده‌نشدن و سالم بودن اتیکت، می‌توانید کالا را مرجوع کنید. کافی است با پشتیبانی تماس بگیرید تا پیک مرجوعی رایگان هماهنگ شود.",
  },
  {
    q: "راهنمای سایز دارید؟",
    a: "بله؛ در صفحهٔ هر محصول، جزئیات قد و سایزبندی در بخش «جنس و نگهداری» آمده است. اگر بین دو سایز هستید، با پشتیبانی تماس بگیرید تا بر اساس قد و فرم بدن راهنمایی‌تان کنیم.",
  },
];

const instaImages = [
  "/images/p-scarf.jpg",
  "/images/p-bag.jpg",
  "/images/p-skirt.jpg",
  "/images/p-blouse.jpg",
  "/images/p-dress.jpg",
];

export default async function HomePage() {
  const [categories, products] = await Promise.all([
    getCategoriesWithCounts(),
    listProducts({ sort: "new" }),
  ]);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-24 -start-24 h-96 w-96 rounded-full bg-blush-100/70 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 end-0 h-96 w-96 rounded-full bg-gold-400/15 blur-3xl" />
        <div className="container-shop relative grid items-center gap-10 py-12 lg:grid-cols-2 lg:py-20">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-white/70 px-4 py-1.5 text-xs font-bold text-gold-600">
              <IconSparkle className="h-4 w-4" />
              کالکشن بهار ۱۴۰۵ رسید
            </span>
            <h1 className="mt-5 text-4xl font-black leading-[1.2] tracking-tight sm:text-5xl lg:text-[3.4rem]">
              ظرافت،
              <br />
              در <span className="text-blush-600">جزئیات</span> است.
            </h1>
            <p className="mt-5 max-w-md text-base leading-8 text-ink-500">
              مانتو، شومیز و اکسسوری‌های دست‌دوز بوتیک ژاو؛ برای زنانی که سادگی را
              لوکس‌ترین انتخاب می‌دانند. کم‌تعداد تولید می‌کنیم تا هر دوخت، بی‌نقص باشد.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/shop" className="btn-dark px-8">
                خرید کالکشن جدید
                <IconArrowLeft className="h-4.5 w-4.5" />
              </Link>
              <Link href="/shop?sale=1" className="btn-outline">
                <IconSparkle className="h-4.5 w-4.5 text-blush-600" />
                مشاهده حراج
              </Link>
            </div>
            <div className="mt-10 flex max-w-md items-center justify-between gap-4 border-t border-cream-200 pt-6">
              {[
                { v: "+۱٬۲۰۰", l: "سفارش موفق" },
                { v: "۹۸٪", l: "رضایت مشتری" },
                { v: "۸ سال", l: "دوختِ بی‌وقفه" },
              ].map((s) => (
                <div key={s.l}>
                  <div className="text-xl font-black text-ink-900">{s.v}</div>
                  <div className="mt-0.5 text-xs text-ink-400">{s.l}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative animate-fade-up" style={{ animationDelay: "0.15s" }}>
            <div className="absolute -inset-3 -z-10 rounded-[2rem] border-2 border-dashed border-gold-500/40" />
            <img
              src="/images/hero.jpg"
              alt="کالکشن بهار ۱۴۰۵ بوتیک ژاو"
              className="aspect-[4/3] w-full rounded-[1.7rem] object-cover shadow-2xl shadow-ink-900/15 lg:aspect-[5/4]"
            />
            <div className="absolute -bottom-5 start-4 flex animate-float items-center gap-3 rounded-2xl bg-white/95 px-4 py-3 shadow-xl shadow-ink-900/10 backdrop-blur sm:start-8">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blush-50 text-blush-600">
                <IconTruck className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-extrabold">ارسال رایگان</p>
                <p className="text-[11px] text-ink-400">خرید بالای ۲ میلیون تومان</p>
              </div>
            </div>
            <div className="absolute top-5 end-5 rounded-full bg-ink-900/85 px-4 py-2 text-xs font-bold text-gold-400 backdrop-blur">
              ✦ دوخت محدود
            </div>
          </div>
        </div>
      </section>

      {/* Trust badges */}
      <section className="border-y border-cream-200 bg-white">
        <div className="container-shop grid grid-cols-2 gap-6 py-8 lg:grid-cols-4">
          {trustItems.map((t) => (
            <div key={t.title} className="flex items-center gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-cream-100 text-blush-600">
                <t.icon className="h-6 w-6" />
              </span>
              <div>
                <p className="text-sm font-extrabold">{t.title}</p>
                <p className="mt-0.5 text-[11px] leading-4 text-ink-400">{t.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="container-shop py-16">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-blush-600">بر اساس سلیقهٔ شما</p>
            <h2 className="section-title mt-1">خرید بر اساس دسته‌بندی</h2>
          </div>
          <Link href="/shop" className="hidden items-center gap-1.5 text-sm font-bold text-ink-500 transition-colors hover:text-blush-600 sm:flex">
            همه محصولات
            <IconArrowLeft className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((c) => (
            <Link key={c.slug} href={`/shop?cat=${c.slug}`} className="group text-center">
              <div className="overflow-hidden rounded-2xl border border-cream-200 bg-cream-100 shadow-sm transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lg">
                <img
                  src={c.image ?? ""}
                  alt={c.name}
                  loading="lazy"
                  className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <p className="mt-3 text-sm font-extrabold transition-colors group-hover:text-blush-600">
                {c.name}
              </p>
              <p className="mt-0.5 text-xs text-ink-400">{faNum(c.count)} کالا</p>
            </Link>
          ))}
        </div>
      </section>

      {/* New arrivals */}
      <section className="container-shop pb-16">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-blush-600">تازه رسیده‌ها</p>
            <h2 className="section-title mt-1">جدیدترین محصولات</h2>
          </div>
          <Link href="/shop" className="flex items-center gap-1.5 text-sm font-bold text-ink-500 transition-colors hover:text-blush-600">
            مشاهده فروشگاه
            <IconArrowLeft className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Sale banner */}
      <section className="container-shop pb-16">
        <div className="relative overflow-hidden rounded-[2rem] bg-ink-900">
          <div className="pointer-events-none absolute -top-20 -end-20 h-72 w-72 rounded-full bg-blush-600/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 start-1/3 h-72 w-72 rounded-full bg-gold-500/10 blur-3xl" />
          <div className="grid items-center lg:grid-cols-2">
            <div className="relative p-8 sm:p-12">
              <span className="inline-flex items-center gap-2 rounded-full bg-blush-600 px-4 py-1.5 text-xs font-bold text-white">
                <IconSparkle className="h-4 w-4" />
                حراج آخر فصل
              </span>
              <h2 className="mt-4 text-3xl font-black leading-snug text-cream-50 sm:text-4xl">
                تا <span className="text-gold-400">۲۵٪ تخفیف</span>
                <br />
                روی کالکشن منتخب
              </h2>
              <p className="mt-3 max-w-sm text-sm leading-7 text-cream-100/60">
                مانتوی کتی، پیراهن ساتن رز، شال بته‌جقه و بافت شتری — فقط تا پایان این هفته
                با قیمت حراج.
              </p>
              <div className="mt-6">
                <Countdown />
              </div>
              <Link href="/shop?sale=1" className="btn-rose mt-7 px-8">
                خرید از حراج
                <IconArrowLeft className="h-4.5 w-4.5" />
              </Link>
            </div>
            <div className="relative hidden h-full min-h-96 lg:block">
              <img
                src="/images/p-dress.jpg"
                alt="پیراهن ساتن رز — حراج آخر فصل"
                className="absolute inset-0 h-full w-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-l from-transparent via-transparent to-ink-900" />
              <div className="absolute top-8 end-8 flex h-20 w-20 rotate-12 items-center justify-center rounded-full bg-gold-500 text-center text-lg font-black leading-5 text-ink-900 shadow-xl">
                ۲۵٪
                <br />
                تخفیف
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="border-y border-cream-200 bg-white py-16">
        <div className="container-shop grid items-center gap-12 lg:grid-cols-2">
          <div className="relative mx-auto w-full max-w-md">
            <img
              src="/images/p-blazer.jpg"
              alt="کت تک لینن — دوخت استودیو ژاو"
              loading="lazy"
              className="aspect-[4/5] w-full rounded-[1.7rem] object-cover shadow-xl shadow-ink-900/10"
            />
            <img
              src="/images/p-scarf.jpg"
              alt="شال ابریشم بته‌جقه"
              loading="lazy"
              className="absolute -bottom-8 -start-4 w-36 -rotate-6 rounded-2xl border-4 border-white object-cover shadow-xl sm:-start-8 sm:w-44"
            />
            <span className="absolute -top-4 -end-3 flex h-14 w-14 items-center justify-center rounded-full bg-blush-600 text-white shadow-lg">
              <IconScissors className="h-6 w-6" />
            </span>
          </div>
          <div>
            <p className="text-sm font-bold text-blush-600">داستان ما</p>
            <h2 className="section-title mt-1">ژاو؛ یعنی خالص</h2>
            <p className="mt-5 leading-8 text-ink-500">
              بوتیک ژاو از یک چرخ خیاطی در اتاقی کوچک شروع شد؛ سال ۱۳۹۸. امروز تیمی از
              دوزندگان و طراحان هستیم که هنوز همان اصل اول را باور داریم: لباس خوب، از
              پارچهٔ خوب و حوصلهٔ زیاد ساخته می‌شود — نه از تولید انبوه.
            </p>
            <ul className="mt-6 space-y-3">
              {[
                "پارچه‌های طبیعی؛ ابریشم، لینن، پشم مرینوس و چرم فول‌گرین",
                "تولید محدود هر مدل و کنترل کیفیت تک‌به‌تک با دست",
                "امکان سفارشی‌دوزی سایز شما بدون هزینهٔ اضافه",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm leading-6 text-ink-700">
                  <span className="mt-0.5 flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-full bg-blush-50 text-blush-600">
                    <IconCheck className="h-3.5 w-3.5" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex items-center gap-5">
              <Link href="/shop" className="btn-dark">
                آشنایی با کالکشن
              </Link>
              <p className="text-xs leading-5 text-ink-400">
                — استودیو ژاو
                <br />
                از ۱۳۹۸، تهران
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="container-shop py-16">
        <div className="mb-10 text-center">
          <p className="text-sm font-bold text-blush-600">مشتری‌ها چه می‌گویند</p>
          <h2 className="section-title mt-1">اعتماد، دوخته‌شده با دست</h2>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {testimonials.map((t) => (
            <figure key={t.name} className="card flex flex-col p-6">
              <Stars rating={5} />
              <blockquote className="mt-4 flex-1 text-sm leading-7 text-ink-700">
                «{t.text}»
              </blockquote>
              <figcaption className="mt-5 flex items-center gap-3 border-t border-cream-200 pt-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-blush-100 text-lg font-black text-blush-700">
                  {t.name[0]}
                </span>
                <div>
                  <p className="text-sm font-extrabold">
                    {t.name} <span className="font-medium text-ink-400">از {t.city}</span>
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                    <IconCheck className="h-3 w-3" />
                    خرید تأییدشده
                  </p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="container-shop pb-16">
        <div className="mx-auto max-w-3xl">
          <div className="mb-8 text-center">
            <p className="text-sm font-bold text-blush-600">سوال‌های پرتکرار</p>
            <h2 className="section-title mt-1">ارسال، مرجوعی و سایز</h2>
          </div>
          <div className="space-y-3">
            {faqs.map((f) => (
              <details key={f.q} className="card group px-6 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-extrabold">
                  {f.q}
                  <IconChevronDown className="h-4.5 w-4.5 shrink-0 text-ink-400 transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 border-t border-cream-200 pt-3 text-sm leading-7 text-ink-500">
                  {f.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Instagram */}
      <section className="container-shop pb-16">
        <div className="mb-6 flex flex-col items-center gap-1 text-center">
          <IconInstagram className="h-6 w-6 text-blush-600" />
          <h2 className="text-lg font-extrabold">ژاو را در اینستاگرام دنبال کنید</h2>
          <a
            href="https://www.instagram.com/"
            target="_blank"
            rel="noreferrer"
            dir="ltr"
            className="text-sm font-bold text-blush-600 hover:text-blush-700"
          >
            @zhav.boutique
          </a>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {instaImages.map((src) => (
            <a
              key={src}
              href="https://www.instagram.com/"
              target="_blank"
              rel="noreferrer"
              className="group relative overflow-hidden rounded-xl"
            >
              <img
                src={src}
                alt="اینستاگرام بوتیک ژاو"
                loading="lazy"
                className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <span className="absolute inset-0 flex items-center justify-center bg-ink-950/0 text-white opacity-0 transition-all duration-300 group-hover:bg-ink-950/40 group-hover:opacity-100">
                <IconInstagram className="h-7 w-7" />
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* Newsletter */}
      <section className="container-shop pb-4">
        <div className="overflow-hidden rounded-[2rem] border border-blush-200/60 bg-gradient-to-l from-blush-50 via-cream-100 to-cream-50 p-8 sm:p-12">
          <div className="grid items-center gap-8 lg:grid-cols-2">
            <div>
              <h2 className="text-2xl font-black sm:text-3xl">به باشگاه مشتریان ژاو بپیوندید</h2>
              <p className="mt-3 max-w-md text-sm leading-7 text-ink-500">
                با عضویت در خبرنامه، <span className="font-bold text-blush-600">۱۰٪ تخفیف اولین خرید</span> بگیرید
                و زودتر از همه از کالکشن‌ها و حراج‌های خصوصی باخبر شوید.
              </p>
            </div>
            <div className="w-full max-w-md lg:justify-self-end">
              <NewsletterForm />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}