import Link from "next/link";
import { Clock, CreditCard, Headphones, Mail, MapPin, Phone, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { STORE } from "@/lib/constants";
import { IS_STATIC } from "@/lib/format";
import type { NavCategory } from "@/lib/types";
import { NewsletterForm } from "./newsletter-form";
import { Logo } from "./ui";

const FEATURES = [
  { icon: Truck, title: "ارسال سریع و رایگان", text: "برای خریدهای بالای ۵ میلیون" },
  { icon: RotateCcw, title: "۷ روز ضمانت بازگشت", text: "بدون پرسش، بدون دردسر" },
  { icon: ShieldCheck, title: "ضمانت اصالت کالا", text: "تضمین کیفیت محصولات" },
  { icon: Headphones, title: "پشتیبانی تلفنی", text: "مشاوره رایگان انتخاب سایز" },
];

function SocialIcon({ label, href, path }: { label: string; href: string; path: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-stone-300 transition hover:bg-brand-500 hover:text-white"
    >
      <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
        <path d={path} />
      </svg>
    </a>
  );
}

export function FeaturesStrip() {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {FEATURES.map((f) => (
        <div key={f.title} className="flex items-center gap-3 rounded-xl border border-stone-200 bg-white p-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-cream text-brand-600">
            <f.icon size={22} />
          </span>
          <span>
            <span className="block text-sm font-bold">{f.title}</span>
            <span className="mt-0.5 block text-xs text-stone-500">{f.text}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

export function Footer({ categories }: { categories: NavCategory[] }) {
  return (
    <footer className="mt-20 bg-ink text-stone-400">
      <div className="border-b border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-6 py-10 lg:flex-row">
          <div className="text-center lg:text-start">
            <h3 className="text-xl font-bold text-white">عضویت در خبرنامه آراد</h3>
            <p className="mt-2 text-sm">از جدیدترین کالکشن‌ها و تخفیف‌های اختصاصی زودتر از همه باخبر شوید.</p>
          </div>
          <NewsletterForm />
        </div>
      </div>

      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
        <div>
          <Logo light />
          <p className="mt-5 text-sm leading-7">
            بوتیک آراد از سال ۱۳۸۸ با هدف ارائه پوشاک مردانه باکیفیت، شیک و متناسب با سلیقه ایرانی فعالیت می‌کند. هر محصول
            با وسواس انتخاب می‌شود تا شما با اطمینان کامل خرید کنید.
          </p>
          <div className="mt-6 flex gap-2">
            <SocialIcon
              label="اینستاگرام"
              href="https://instagram.com"
              path="M12 2.2c3.2 0 3.6 0 4.8.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1 .4 2.2.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1 .4-2.2.4-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1-.4-2.2C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1-.4 2.2-.4C8.4 2.2 8.8 2.2 12 2.2zm0 4.6a5.2 5.2 0 1 0 0 10.4 5.2 5.2 0 0 0 0-10.4zm0 8.6a3.4 3.4 0 1 1 0-6.8 3.4 3.4 0 0 1 0 6.8zm5.4-9.9a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z"
            />
            <SocialIcon
              label="تلگرام"
              href="https://telegram.org"
              path="M21.9 4.3 18.7 19.5c-.2 1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.3-5 9.2-8.3c.4-.4-.1-.6-.6-.2L6.2 13.2l-4.9-1.5c-1.1-.3-1.1-1.1.2-1.6L20.6 2.7c.9-.3 1.7.2 1.3 1.6z"
            />
            <SocialIcon
              label="واتساپ"
              href="https://whatsapp.com"
              path="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.8 14.1c-.2.7-1.4 1.3-2 1.4-.5.1-1.2.1-1.9-.1-.4-.1-1-.3-1.7-.6-3-1.3-4.9-4.3-5.1-4.5-.1-.2-1.2-1.6-1.2-3.1s.8-2.2 1.1-2.5c.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.3.5-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.1 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l2 1c.3.1.5.2.5.3.1.2.1.7-.1 1.5z"
            />
          </div>
        </div>

        <div>
          <h4 className="mb-5 text-base font-bold text-white">دسترسی سریع</h4>
          <ul className="space-y-3 text-sm">
            {[
              ["/shop", "فروشگاه"],
              ["/shop?sale=1", "حراج و تخفیف‌ها"],
              ["/track", "پیگیری سفارش"],
              ["/blog", "مجله استایل آراد"],
              ["/wishlist", "علاقه‌مندی‌ها"],
              ["/cart", "سبد خرید"],
              ["/about", "درباره ما و تماس"],
            ].map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="transition hover:text-brand-300">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="mb-5 text-base font-bold text-white">دسته‌بندی‌ها</h4>
          <ul className="space-y-3 text-sm">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/shop?category=${c.slug}`} className="transition hover:text-brand-300">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="mb-5 text-base font-bold text-white">تماس با ما</h4>
          <ul className="space-y-4 text-sm">
            <li className="flex gap-3">
              <MapPin size={18} className="mt-0.5 shrink-0 text-brand-400" />
              <span className="leading-6">{STORE.address}</span>
            </li>
            <li className="flex items-center gap-3">
              <Phone size={18} className="shrink-0 text-brand-400" />
              <span dir="ltr">{STORE.phone}</span>
            </li>
            <li className="flex items-center gap-3">
              <Mail size={18} className="shrink-0 text-brand-400" />
              <span dir="ltr">{STORE.email}</span>
            </li>
            <li className="flex items-center gap-3">
              <Clock size={18} className="shrink-0 text-brand-400" />
              <span>{STORE.hours}</span>
            </li>
          </ul>
          <div className="mt-6 flex gap-3">
            <div className="flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-lg bg-white text-center text-[10px] font-bold leading-4 text-ink">
              <ShieldCheck size={24} className="text-brand-600" />
              نماد اعتماد
            </div>
            <div className="flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-lg bg-white text-center text-[10px] font-bold leading-4 text-ink">
              <CreditCard size={24} className="text-brand-600" />
              پرداخت امن
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-5 text-xs sm:flex-row">
          <p>© تمامی حقوق مادی و معنوی این وب‌سایت متعلق به بوتیک مردانه آراد است.</p>
          <Link href={IS_STATIC ? "/admin/" : "/admin"} className="transition hover:text-white">
            پیشخوان مدیریت فروشگاه
          </Link>
        </div>
      </div>
    </footer>
  );
}
