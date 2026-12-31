import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

import {
  ArrowLeft,
  DropIcon,
  GiftIcon,
  LeafIcon,
  ShieldIcon,
  SparkleIcon,
  TruckIcon,
  UserIcon,
} from "@/components/Icons";
import { getCategories, searchProducts } from "@/lib/queries";
import { formatNumber, px } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "درباره رُژان بیوتی",
  description:
    "داستان فروشگاه اینترنتی رُژان بیوتی، ارزش‌ها، تیم کارشناسی و تعهد ما به عرضه لوازم آرایشی اصل.",
};

const milestones = [
  { year: "۱۳۹۴", title: "آغاز کار با یک فروشگاه کوچک", text: "رُژان با ۴۰ محصول و یک اتاق ۱۲ متری در تهران شروع شد." },
  { year: "۱۳۹۷", title: "راه‌اندازی فروشگاه اینترنتی", text: "ارسال به سراسر کشور و افزودن برندهای بین‌المللی به سبد محصولات." },
  { year: "۱۴۰۰", title: "گواهی اصالت و بچ‌کد", text: "همه کالاها دارای کد رهگیری اصالت و تضمین بازگشت ۷ روزه شدند." },
  { year: "۱۴۰۲", title: "واحد مشاوره تخصصی", text: "تیم کارشناسان پوست و مو برای مشاوره رایگان پیش از خرید تشکیل شد." },
  { year: "۱۴۰۴", title: "۱۲۰ هزار مشتری وفادار", text: "امروز روزانه بیش از ۹۰۰ سفارش از ۳۱ استان ایران پردازش می‌شود." },
];

const values = [
  {
    icon: ShieldIcon,
    title: "اصالت، خط قرمز ماست",
    text: "هیچ کالایی بدون تأیید واحد کنترل کیفیت و بررسی بچ‌کد وارد انبار نمی‌شود.",
  },
  {
    icon: LeafIcon,
    title: "مسئولیت نسبت به پوست و طبیعت",
    text: "اولویت با برندهایی است که تست حیوانی ندارند و بسته‌بندی قابل بازیافت ارائه می‌دهند.",
  },
  {
    icon: UserIcon,
    title: "مشاوره پیش از فروش",
    text: "ما ترجیح می‌دهیم محصول اشتباه نفروشیم؛ حتی اگر یعنی سبد خرید کوچک‌تر شود.",
  },
  {
    icon: GiftIcon,
    title: "تجربه‌ای در شأن هدیه",
    text: "هر سفارش با بسته‌بندی اختصاصی، کارت دست‌نویس و نمونه‌های رایگان ارسال می‌شود.",
  },
];

const team = [
  { name: "دکتر شیرین مرادی", role: "سرپرست واحد مشاوره پوست", emoji: px(1179078, 600, 600) },
  { name: "مینا توکلی", role: "آرایشگر حرفه‌ای و مدرس میکاپ", emoji: px(6651644, 600, 600) },
  { name: "کامران دهقان", role: "مدیر تأمین و کنترل اصالت", emoji: px(10648949, 600, 600) },
  { name: "آیدا رحیمی", role: "سرپرست تجربه مشتری", emoji: px(17842139, 600, 600) },
];

export default async function AboutPage() {
  const [categories, products] = await Promise.all([
    getCategories(),
    searchProducts({ perPage: 100 }),
  ]);

  const totalSold = products.items.reduce((sum, item) => sum + item.sold, 0);

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50 to-cream-50">
        <div className="container-x grid items-center gap-10 py-14 lg:grid-cols-2">
          <div>
            <p className="kicker">درباره ما</p>
            <h1 className="mt-3 text-[clamp(1.7rem,4.5vw,2.8rem)] font-black leading-snug text-plum-950">
              رُژان؛ جایی که زیبایی با صداقت همراه می‌شود
            </h1>
            <p className="mt-5 max-w-xl text-[14px] leading-9 text-plum-600">
              فروشگاه اینترنتی رُژان بیوتی با این باور ساخته شد که خرید لوازم آرایشی نباید با نگرانی
              از تقلبی بودن کالا همراه باشد. ما مستقیماً از نمایندگان رسمی برندها تأمین می‌کنیم، هر
              قلم کالا را پیش از ارسال کنترل کیفیت می‌کنیم و اگر نتیجه دلخواه شما نبود، بدون بحث آن
              را پس می‌گیریم.
            </p>
            <p className="mt-4 max-w-xl text-[14px] leading-9 text-plum-600">
              امروز تیمی ۴۲ نفره از کارشناسان پوست، آرایشگران حرفه‌ای، متخصصان تأمین و پشتیبانی،
              کنار هم کار می‌کنند تا تجربه خرید زیبایی در ایران به سطح استانداردهای جهانی نزدیک شود.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="btn btn-primary h-12 px-7 text-sm">
                دیدن محصولات
                <ArrowLeft className="size-4.5" />
              </Link>
              <Link href="/contact" className="btn btn-ghost h-12 px-6 text-[13px]">
                گفتگو با تیم ما
              </Link>
            </div>
          </div>

          <div className="relative">
            <Image
              src={px(4841273, 1000, 900)}
              alt="محصولات آرایشی اصل رُژان"
              width={1000}
              height={900}
              priority
              className="aspect-[5/4] w-full rounded-[2.5rem] object-cover shadow-lift"
            />
            <div className="absolute -bottom-5 right-5 rounded-3xl bg-white p-4 shadow-lift">
              <p className="text-2xl font-black text-brand-700">۹۸٪</p>
              <p className="text-[11.5px] font-bold text-plum-500">رضایت از خرید</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-plum-100 bg-white py-10">
        <div className="container-x grid grid-cols-2 gap-6 text-center lg:grid-cols-4">
          {[
            { value: formatNumber(totalSold), label: "فروش موفق محصول" },
            { value: `${formatNumber(categories.length)} دسته`, label: "دسته‌بندی تخصصی" },
            { value: "۱۲۰٬۰۰۰+", label: "مشتری در سراسر ایران" },
            { value: "۴۲ نفر", label: "تیم متخصص رُژان" },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="text-[clamp(1.4rem,3vw,2rem)] font-black text-plum-950">{stat.value}</p>
              <p className="mt-1.5 text-[12.5px] font-semibold text-plum-500">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-x py-16">
        <div className="max-w-2xl">
          <p className="kicker">ارزش‌های ما</p>
          <h2 className="section-title mt-2">چهار اصلی که هرگز زیر سؤال نمی‌روند</h2>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {values.map((value) => (
            <div key={value.title} className="card flex gap-4 p-6">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600">
                <value.icon className="size-6" />
              </span>
              <div>
                <h3 className="text-[14.5px] font-extrabold text-plum-950">{value.title}</h3>
                <p className="mt-2 text-[12.5px] leading-7 text-plum-600">{value.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-plum-950 py-16 text-cream-100">
        <div className="container-x">
          <div className="max-w-2xl">
            <p className="kicker text-brand-300">مسیر ما</p>
            <h2 className="section-title mt-2 text-white">از یک اتاق کوچک تا سراسر ایران</h2>
          </div>

          <ol className="mt-10 grid gap-6 md:grid-cols-5">
            {milestones.map((milestone, index) => (
              <li key={milestone.year} className="relative rounded-3xl bg-white/6 p-5 ring-1 ring-white/10">
                <span className="grid size-9 place-items-center rounded-full bg-brand-500 text-[13px] font-black text-white">
                  {(index + 1).toLocaleString("fa-IR")}
                </span>
                <p className="mt-4 font-display text-lg font-bold text-gold-300">{milestone.year}</p>
                <p className="mt-1 text-[13px] font-extrabold text-white">{milestone.title}</p>
                <p className="mt-2 text-[11.5px] leading-6 text-cream-100/60">{milestone.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-x py-16">
        <div className="max-w-2xl">
          <p className="kicker">تیم رُژان</p>
          <h2 className="section-title mt-2">آدم‌هایی که پشت هر سفارش ایستاده‌اند</h2>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((member) => (
            <div key={member.name} className="card overflow-hidden text-center transition hover:-translate-y-1 hover:shadow-lift">
              <div className="relative aspect-square">
                <Image src={member.emoji} alt={member.name} fill sizes="25vw" className="object-cover" />
              </div>
              <div className="p-5">
                <p className="text-[14px] font-extrabold text-plum-950">{member.name}</p>
                <p className="mt-1.5 text-[11.5px] leading-6 text-plum-500">{member.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container-x pb-16">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-l from-brand-600 via-brand-500 to-gold-500 p-8 text-center sm:p-14">
          <SparkleIcon className="mx-auto size-10 text-white/85" />
          <h2 className="mt-4 text-[clamp(1.4rem,3.5vw,2.2rem)] font-black leading-snug text-white">
            آماده‌ای روتین زیبایی‌ات را ارتقا بدهی؟
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-[13.5px] leading-8 text-white/80">
            بیش از {formatNumber(products.total)} محصول اصل در {formatNumber(categories.length)}{" "}
            دسته‌بندی تخصصی، همراه با مشاوره رایگان و ارسال سریع.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/shop" className="btn h-12 bg-white px-8 text-sm text-brand-700 transition hover:bg-brand-50">
              شروع خرید
              <ArrowLeft className="size-4.5" />
            </Link>
            <Link
              href="/blog"
              className="btn h-12 border border-white/40 bg-white/10 px-7 text-[13px] text-white backdrop-blur transition hover:bg-white/20"
            >
              مطالعه مجله زیبایی
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[12px] font-semibold text-white/85">
            <span className="flex items-center gap-1.5">
              <TruckIcon className="size-4" /> ارسال رایگان بالای ۱٬۵۰۰٬۰۰۰ تومان
            </span>
            <span className="flex items-center gap-1.5">
              <DropIcon className="size-4" /> نمونه رایگان روی هر سفارش
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldIcon className="size-4" /> ضمانت بازگشت ۷ روزه
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
