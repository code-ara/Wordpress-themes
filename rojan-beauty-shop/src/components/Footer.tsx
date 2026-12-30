import Link from "next/link";

import { NewsletterForm } from "@/components/NewsletterForm";
import {
  InstagramIcon,
  MailIcon,
  PhoneIcon,
  PinIcon,
  ShieldIcon,
  SparkleIcon,
  TelegramIcon,
  TruckIcon,
  WhatsappIcon,
} from "@/components/Icons";

const quickLinks = [
  { name: "فروشگاه", href: "/shop" },
  { name: "تخفیف‌های ویژه", href: "/shop?sort=discount" },
  { name: "جدیدترین محصولات", href: "/shop?sort=newest" },
  { name: "پرفروش‌ترین‌ها", href: "/shop?sort=bestselling" },
  { name: "مجله زیبایی", href: "/blog" },
];

const serviceLinks = [
  { name: "پیگیری سفارش", href: "/track" },
  { name: "سبد خرید", href: "/cart" },
  { name: "علاقه‌مندی‌ها", href: "/wishlist" },
  { name: "درباره رُژان", href: "/about" },
  { name: "تماس با ما", href: "/contact" },
];

const policies = [
  "شرایط و قوانین استفاده",
  "حریم خصوصی کاربران",
  "رویه بازگرداندن کالا",
  "سؤالات متداول",
  "ضمانت اصالت کالا",
];

export function Footer({ categories }: { categories: { name: string; slug: string }[] }) {
  return (
    <footer className="mt-20 bg-plum-950 text-cream-100">
      <div className="border-b border-white/10">
        <div className="container-x grid gap-6 py-10 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: TruckIcon,
              title: "ارسال سریع و رایگان",
              text: "تحویل اکسپرس در تهران و ارسال رایگان بالای ۱٬۵۰۰٬۰۰۰ تومان",
            },
            {
              icon: ShieldIcon,
              title: "ضمانت اصالت کالا",
              text: "تمام محصولات دارای بچ‌کد و هولوگرام اصالت هستند",
            },
            {
              icon: SparkleIcon,
              title: "مشاوره تخصصی رایگان",
              text: "کارشناسان پوست و مو، روتین مناسب شما را پیشنهاد می‌دهند",
            },
            {
              icon: WhatsappIcon,
              title: "پشتیبانی ۷ روز هفته",
              text: "از ۹ صبح تا ۲۱ پاسخگوی تماس، چت و پیام شما هستیم",
            },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white/8 text-brand-300">
                <item.icon className="size-5.5" />
              </span>
              <div>
                <p className="text-[13.5px] font-extrabold text-white">{item.title}</p>
                <p className="mt-1 text-[12px] leading-6 text-cream-100/60">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="container-x grid gap-10 py-14 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="flex items-center gap-2.5">
            <span className="grid size-11 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white">
              <SparkleIcon className="size-5.5" />
            </span>
            <span className="leading-none">
              <span className="block text-xl font-extrabold text-white">رُژان بیوتی</span>
              <span className="mt-1 block font-display text-[10px] tracking-[0.3em] text-brand-300">
                ROJAN BEAUTY STORE
              </span>
            </span>
          </div>
          <p className="mt-5 max-w-sm text-[13px] leading-7 text-cream-100/65">
            فروشگاه اینترنتی لوازم آرایشی و بهداشتی رُژان، از سال ۱۳۹۴ با هدف عرضه محصولات اصل و
            باکیفیت آغاز به کار کرد. امروز بیش از ۱۲۰٬۰۰۰ مشتری در سراسر ایران به ما اعتماد کرده‌اند.
          </p>

          <div className="mt-6 flex items-center gap-2">
            {[InstagramIcon, TelegramIcon, WhatsappIcon, MailIcon].map((Icon, index) => (
              <a
                key={index}
                href="#"
                aria-label="شبکه‌های اجتماعی"
                className="btn size-10 border border-white/12 bg-white/5 text-cream-100/80 transition hover:border-brand-400 hover:bg-brand-500 hover:text-white"
              >
                <Icon className="size-4.5" />
              </a>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-[11px] font-bold text-cream-100/70">
              <ShieldIcon className="size-4 text-brand-300" />
              نماد اعتماد الکترونیکی
            </div>
            <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-[11px] font-bold text-cream-100/70">
              <SparkleIcon className="size-4 text-brand-300" />
              ساماندهی وزارت صمت
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <h3 className="text-[13.5px] font-extrabold text-white">دسترسی سریع</h3>
          <ul className="mt-4 space-y-2.5">
            {quickLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-[12.5px] text-cream-100/60 transition hover:text-brand-300"
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h3 className="text-[13.5px] font-extrabold text-white">دسته‌بندی‌ها</h3>
          <ul className="mt-4 space-y-2.5">
            {categories.slice(0, 6).map((category) => (
              <li key={category.slug}>
                <Link
                  href={`/shop?category=${category.slug}`}
                  className="text-[12.5px] text-cream-100/60 transition hover:text-brand-300"
                >
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h3 className="text-[13.5px] font-extrabold text-white">خدمات مشتریان</h3>
          <ul className="mt-4 space-y-2.5">
            {serviceLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-[12.5px] text-cream-100/60 transition hover:text-brand-300"
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h3 className="text-[13.5px] font-extrabold text-white">تماس با ما</h3>
          <ul className="mt-4 space-y-3 text-[12.5px] text-cream-100/60">
            <li className="flex items-start gap-2">
              <PhoneIcon className="mt-0.5 size-4 shrink-0 text-brand-300" />
              <span dir="ltr">۰۲۱-۹۱۰۰۱۲۳۴</span>
            </li>
            <li className="flex items-start gap-2">
              <MailIcon className="mt-0.5 size-4 shrink-0 text-brand-300" />
              <span dir="ltr">hello@rojan.beauty</span>
            </li>
            <li className="flex items-start gap-2">
              <PinIcon className="mt-0.5 size-4 shrink-0 text-brand-300" />
              <span>تهران، خیابان شریعتی، برج گلستان، طبقه ۷</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x grid items-center gap-6 py-10 lg:grid-cols-2">
          <div>
            <h3 className="text-base font-extrabold text-white">
              عضو خبرنامه رُژان شوید
            </h3>
            <p className="mt-1.5 text-[12.5px] leading-6 text-cream-100/60">
              از تخفیف‌های اختصاصی، محصولات جدید و مقاله‌های آموزشی زیبایی باخبر شوید.
            </p>
          </div>
          <NewsletterForm tone="dark" />
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-4 py-6 text-[11.5px] text-cream-100/45 md:flex-row">
          <p>
            © ۱۴۰۴ تمامی حقوق برای فروشگاه اینترنتی رُژان بیوتی محفوظ است.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            {policies.map((policy) => (
              <Link key={policy} href="/about" className="transition hover:text-brand-300">
                {policy}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
