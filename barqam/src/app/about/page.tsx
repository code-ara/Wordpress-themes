import type { Metadata } from "next";
import Link from "next/link";
import {
  BoltIcon,
  ChartIcon,
  LeafIcon,
  ShieldIcon,
  ToolIcon,
  TruckIcon,
  UserIcon,
} from "@/components/icons";
import { getStoreStats, listCategories } from "@/lib/queries";
import { formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "درباره برقام",
  description:
    "داستان برقام، فروشگاه تخصصی لوازم خانگی برقی؛ انبار مرکزی، ناوگان باربری تخصصی و شبکه تکنسین‌های رسمی در ۳۱ استان.",
};

const TIMELINE = [
  {
    year: "۱۳۹۲",
    title: "آغاز کار با صوتی تصویری",
    text: "فروشگاه کوچک برقام در خیابان جمهوری تهران با فروش تلویزیون و سیستم صوتی آغاز به کار کرد.",
  },
  {
    year: "۱۳۹۶",
    title: "ورود به لوازم سنگین",
    text: "افزودن یخچال فریزر، لباسشویی و ظرفشویی به سبد کالا و راه‌اندازی اولین انبار ۱۲۰۰ متری.",
  },
  {
    year: "۱۳۹۹",
    title: "راه‌اندازی فروشگاه اینترنتی",
    text: "عرضه آنلاین با ارسال سراسری، قیمت شفاف و سیستم رهگیری سفارش برای مشتریان شهرستان.",
  },
  {
    year: "۱۴۰۱",
    title: "شبکه نصب تخصصی",
    text: "قرارداد با بیش از ۲۴۰ تکنسین رسمی برای نصب کولر گازی، پکیج و لوازم شستشو در ۳۱ استان.",
  },
  {
    year: "۱۴۰۴",
    title: "خانه هوشمند و اقساط",
    text: "ورود دسته خانه هوشمند به فروشگاه و راه‌اندازی سامانه خرید اقساطی تا ۳۶ ماه بدون ضامن.",
  },
];

const VALUES = [
  {
    icon: ShieldIcon,
    title: "اصالت کالا، خط قرمز ماست",
    text: "هیچ کالایی بدون هولوگرام گارانتی رسمی وارد انبار برقام نمی‌شود. تأمین مستقیم از شرکت‌های گارانتی‌کننده و نمایندگان رسمی برندها.",
  },
  {
    icon: ChartIcon,
    title: "قیمت شفاف و بدون بازی",
    text: "قیمت نهایی شامل مالیات، هزینه ارسال و نصب در همان صفحه محصول اعلام می‌شود. تخفیف‌ها بر اساس قیمت واقعی ۳۰ روز گذشته محاسبه می‌شود.",
  },
  {
    icon: ToolIcon,
    title: "خدمات پس از فروش واقعی",
    text: "فروش پایان کار نیست؛ نصب، سرویس دوره‌ای و تأمین قطعات اصلی تا ۱۰ سال توسط شبکه تکنسین‌های مورد تأیید انجام می‌شود.",
  },
  {
    icon: LeafIcon,
    title: "اولویت با کالای کم‌مصرف",
    text: "در پیشنهاد محصولات، رده مصرف انرژی یک معیار اصلی است تا هزینه قبض خانواده‌ها در بلندمدت کاهش یابد.",
  },
];

export default async function AboutPage() {
  const [stats, categories] = await Promise.all([getStoreStats(), listCategories()]);

  return (
    <div>
      <section className="bg-brand-950 py-12 text-sand-100 md:py-16">
        <div className="container-x grid items-center gap-8 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <span className="chip bg-accent-400 text-brand-950">
              <BoltIcon className="h-3.5 w-3.5" />
              از ۱۳۹۲ تا امروز
            </span>
            <h1 className="mt-4 text-3xl font-black leading-snug text-sand-50 md:text-[2.4rem]">
              برقام؛ تخصصی‌ترین فروشگاه لوازم خانگی برقی
            </h1>
            <p className="mt-4 max-w-2xl text-[13.5px] leading-9 text-sand-300">
              ما فقط کالا نمی‌فروشیم؛ از محاسبه ظرفیت کولر گازی برای متراژ پذیرایی شما تا
              انتخاب لباسشویی متناسب با تعداد نفرات خانواده، و بعد از خرید هم نصب، سرویس و
              تأمین قطعات، همه در یک مجموعه انجام می‌شود. امروز {formatNumber(stats.products)}{" "}
              کالای فعال در {formatNumber(categories.length)} دسته‌بندی، با ناوگان باربری
              اختصاصی و شبکه ۲۴۰ تکنسین رسمی در سراسر ایران فعالیت می‌کنیم.
            </p>
            <div className="mt-7 flex flex-wrap gap-2">
              <Link href="/products" className="btn btn-accent h-11 px-5 text-[13px]">
                ورود به فروشگاه
              </Link>
              <Link href="/contact" className="btn h-11 border border-white/15 bg-white/8 px-5 text-[13px] text-sand-50">
                تماس با ما
              </Link>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-3">
            {[
              { k: "کالای فعال", v: formatNumber(stats.products) },
              { k: "سفارش ثبت‌شده", v: formatNumber(stats.orders) },
              { k: "نظر کاربران", v: formatNumber(stats.reviews) },
              { k: "استان تحت پوشش", v: "۳۱" },
              { k: "تکنسین رسمی", v: "۲۴۰+" },
              { k: "سال تجربه", v: "۱۲" },
            ].map((s) => (
              <div key={s.k} className="rounded-2xl bg-white/6 p-4 ring-1 ring-white/10">
                <dt className="text-[11.5px] text-sand-400">{s.k}</dt>
                <dd className="mt-1 text-2xl font-black text-accent-300 tabular-nums">{s.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="container-x py-12">
        <h2 className="text-xl font-extrabold text-ink md:text-2xl">مسیر رشد برقام</h2>
        <p className="mt-2 max-w-2xl text-[13px] leading-8 text-ink-soft">
          از یک مغازه ۴۰ متری در جمهوری تا فروشگاه اینترنتی با انبار مرکزی و ناوگان
          اختصاصی؛ این مسیر را با اعتماد مشتریان طی کرده‌ایم.
        </p>
        <ol className="mt-7 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {TIMELINE.map((t, i) => (
            <li key={t.year} className="card-soft relative p-5">
              <span className="absolute left-4 top-4 text-[11px] font-black text-sand-400 tabular-nums">
                ۰{i + 1}
              </span>
              <p className="text-lg font-black text-accent-500">{t.year}</p>
              <h3 className="mt-2 text-[13.5px] font-bold text-ink">{t.title}</h3>
              <p className="mt-2 text-[12px] leading-7 text-ink-soft">{t.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-sand-100/80 py-12">
        <div className="container-x">
          <h2 className="text-xl font-extrabold text-ink md:text-2xl">ارزش‌هایی که رعایت می‌کنیم</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {VALUES.map((v) => (
              <div key={v.title} className="card-soft flex gap-4 p-5">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700">
                  <v.icon className="h-5.5 w-5.5" />
                </span>
                <div>
                  <h3 className="text-[14px] font-extrabold text-ink">{v.title}</h3>
                  <p className="mt-2 text-[12.5px] leading-8 text-ink-soft">{v.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-12">
        <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
          <div className="card-soft p-6">
            <h2 className="text-lg font-extrabold text-ink">زیرساخت لجستیک و نصب</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {[
                { icon: TruckIcon, t: "ناوگان اختصاصی", d: "۱۸ کامیونت مسقف با کفی ضربه‌گیر برای لوازم سنگین" },
                { icon: ToolIcon, t: "شبکه نصب", d: "۲۴۰ تکنسین رسمی در ۳۱ استان با گواهی فنی" },
                { icon: UserIcon, t: "تیم پشتیبانی", d: "۳۲ کارشناس فروش و ۱۲ کارشناس خدمات پس از فروش" },
              ].map((b) => (
                <div key={b.t} className="rounded-2xl bg-sand-50 p-4 ring-1 ring-sand-200">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-brand-700 ring-1 ring-sand-200">
                    <b.icon className="h-5 w-5" />
                  </span>
                  <p className="mt-3 text-[13px] font-bold text-ink">{b.t}</p>
                  <p className="mt-1 text-[11.5px] leading-6 text-ink-soft">{b.d}</p>
                </div>
              ))}
            </div>
            <p className="mt-5 text-[12.5px] leading-8 text-ink-soft">
              انبار مرکزی برقام با مساحت ۶٬۵۰۰ مترمربع در شهرک صنعتی چهاردانگه قرار دارد و
              موجودی سایت به‌صورت لحظه‌ای با سیستم انبار همگام است؛ به همین دلیل کالایی که
              «موجود» می‌بینید، واقعاً در انبار است و پس از ثبت سفارش لغو نمی‌شود.
            </p>
          </div>

          <div className="rounded-3xl bg-brand-900 p-6 text-sand-200">
            <h2 className="text-lg font-extrabold text-sand-50">همکاری با برقام</h2>
            <ul className="mt-4 space-y-3 text-[12.5px] leading-7">
              <li className="flex gap-2.5">
                <ShieldIcon className="mt-1 h-4 w-4 shrink-0 text-accent-300" />
                فروش عمده به شرکت‌ها، سازمان‌ها و پروژه‌های ساختمانی با فاکتور رسمی
              </li>
              <li className="flex gap-2.5">
                <ToolIcon className="mt-1 h-4 w-4 shrink-0 text-accent-300" />
                جذب تکنسین نصب و سرویسکار مجاز در شهرهای فاقد پوشش
              </li>
              <li className="flex gap-2.5">
                <ChartIcon className="mt-1 h-4 w-4 shrink-0 text-accent-300" />
                همکاری در فروش با کمیسیون توافقی و تسویه هفتگی
              </li>
            </ul>
            <Link href="/contact" className="btn btn-accent mt-5 h-11 w-full text-[13px]">
              ارسال درخواست همکاری
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
