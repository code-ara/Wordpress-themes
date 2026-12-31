import Link from "next/link";
import { NewsletterForm } from "@/components/NewsletterForm";
import {
  BoltIcon,
  CardIcon,
  MailIcon,
  PhoneIcon,
  PinIcon,
  RefreshIcon,
  ShieldIcon,
  ToolIcon,
  TruckIcon,
} from "@/components/icons";
import type { CategoryData } from "@/lib/types";

const IS_STATIC = process.env.NEXT_PUBLIC_STATIC_EXPORT === "1";

const SERVICES = [
  { href: "/products?sort=discount", label: "تخفیف‌های امروز" },
  { href: "/products?sort=popular", label: "پرفروش‌ترین محصولات" },
  { href: "/compare", label: "مقایسه محصولات" },
  { href: "/wishlist", label: "علاقه‌مندی‌های من" },
  { href: "/track", label: "پیگیری سفارش" },
  { href: "/blog", label: "مجله و راهنمای خرید" },
];

const HELP = [
  { href: "/contact", label: "تماس با پشتیبانی" },
  { href: "/about", label: "درباره برقام" },
  { href: "/installment", label: "خرید اقساطی لوازم خانگی" },
  { href: "/products?category=heating-cooling", label: "نصب و راه‌اندازی رایگان" },
  { href: "/admin", label: "پنل مدیریت فروشگاه" },
];

const TRUST = [
  { icon: ShieldIcon, title: "ضمانت اصالت کالا", text: "تمام محصولات دارای هولوگرام و گارانتی رسمی شرکتی هستند." },
  { icon: TruckIcon, title: "ارسال تخصصی", text: "باربری اختصاصی لوازم سنگین در ۳۱ استان با بیمه کامل محموله." },
  { icon: ToolIcon, title: "نصب توسط تکنسین", text: "نصب و راه‌اندازی کولر گازی، پکیج و لباسشویی در محل." },
  { icon: RefreshIcon, title: "۷ روز بازگشت کالا", text: "در صورت مغایرت یا ایراد فنی، بدون قید و شرط بازگردانید." },
];

export function Footer({ categories }: { categories: CategoryData[] }) {
  return (
    <footer className="mt-20 bg-brand-950 text-sand-200">
      <div className="container-x border-b border-white/8 py-10">
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {TRUST.map((t) => (
            <div key={t.title} className="flex gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/8 text-accent-300">
                <t.icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[13.5px] font-bold text-sand-50">{t.title}</p>
                <p className="mt-1 text-[11.5px] leading-6 text-sand-400">{t.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="container-x grid gap-10 py-12 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-brand-600 to-brand-900 text-accent-300">
              <BoltIcon className="h-6 w-6" />
            </span>
            <span>
              <span className="block text-lg font-black text-sand-50">بَرقــام</span>
              <span className="block text-[11px] text-sand-400">
                فروشگاه تخصصی لوازم خانگی برقی
              </span>
            </span>
          </div>
          <p className="mt-4 max-w-sm text-[12.5px] leading-7 text-sand-400">
            برقام از سال ۱۳۹۲ کار خود را با فروش لوازم صوتی تصویری آغاز کرد و امروز
            بیش از ۳۵۰ کالای اصل در دسته‌های سرمایش و گرمایش، شستشو، نظافت، لوازم
            برقی شخصی و خانه هوشمند را با گارانتی معتبر و نصب تخصصی به سراسر ایران
            ارسال می‌کند.
          </p>
          <ul className="mt-5 space-y-2.5 text-[12.5px]">
            <li className="flex items-center gap-2">
              <PhoneIcon className="h-4 w-4 text-accent-300" />
              <a href="tel:02191009200" dir="ltr" className="hover:text-accent-200">
                021-91009200
              </a>
              <span className="text-sand-400">(۹ صبح تا ۹ شب)</span>
            </li>
            <li className="flex items-center gap-2">
              <MailIcon className="h-4 w-4 text-accent-300" />
              <a href="mailto:sales@barqam.shop" dir="ltr" className="hover:text-accent-200">
                sales@barqam.shop
              </a>
            </li>
            <li className="flex items-start gap-2">
              <PinIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent-300" />
              <span className="text-sand-400">
                تهران، خیابان میرداماد، برج پایتخت، طبقه ۴، واحد ۱۲
              </span>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-[13px] font-black text-sand-50">دسته‌بندی محصولات</h3>
          <ul className="space-y-2.5 text-[12.5px]">
            {categories.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/products?category=${c.slug}`}
                  className="text-sand-400 transition hover:text-accent-200"
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-[13px] font-black text-sand-50">خدمات مشتریان</h3>
          <ul className="space-y-2.5 text-[12.5px]">
            {SERVICES.map((s) => (
              <li key={s.href + s.label}>
                <Link href={s.href} className="text-sand-400 transition hover:text-accent-200">
                  {s.label}
                </Link>
              </li>
            ))}
          </ul>
          <h3 className="mb-4 mt-6 text-[13px] font-black text-sand-50">راهنما</h3>
          <ul className="space-y-2.5 text-[12.5px]">
            {HELP.filter((s) => !(IS_STATIC && s.href === "/admin")).map((s) => (
              <li key={s.href + s.label}>
                <Link href={s.href} className="text-sand-400 transition hover:text-accent-200">
                  {s.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <NewsletterForm />
          <div className="mt-6 grid grid-cols-3 gap-2">
            {["نماد اعتماد الکترونیکی", "ساماندهی رسانه‌های دیجیتال", "اتحادیه لوازم خانگی"].map(
              (badge) => (
                <div
                  key={badge}
                  className="grid aspect-square place-items-center rounded-xl bg-white/6 p-2 text-center text-[9.5px] leading-4 text-sand-400 ring-1 ring-white/10"
                >
                  {badge}
                </div>
              ),
            )}
          </div>
          <div className="mt-5 flex items-center gap-2 text-[11.5px] text-sand-400">
            <CardIcon className="h-4 w-4 text-accent-300" />
            پرداخت امن از طریق درگاه بانکی، اقساط ۱۲ تا ۳۶ ماهه و پرداخت در محل
          </div>
        </div>
      </div>

      {IS_STATIC && (
        <div className="border-t border-white/8 bg-accent-400/10">
          <p className="container-x py-3 text-center text-[11.5px] leading-6 text-accent-200">
            نسخه نمایشی استاتیک روی GitHub Pages — سبد خرید، سفارش‌ها و نظرها فقط در
            مرورگر شما ذخیره می‌شوند. سورس کامل فروشگاه (Next.js + PostgreSQL) در همین
            مخزن، پوشه <span dir="ltr">barqam</span> قرار دارد.
          </p>
        </div>
      )}

      <div className="border-t border-white/8">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-5 text-[11.5px] text-sand-400 md:flex-row">
          <p>
            © ۱۴۰۴ فروشگاه اینترنتی بَرقــام — تمامی حقوق محفوظ است. قیمت‌ها به تومان
            و شامل مالیات بر ارزش افزوده است.
          </p>
          <p className="flex items-center gap-3">
            <span>نسخه ۲.۴.۰</span>
            <span className="h-3 w-px bg-white/15" />
            <Link href="/about" className="hover:text-accent-200">
              قوانین و مقررات
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
