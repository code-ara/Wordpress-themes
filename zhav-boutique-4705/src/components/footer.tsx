import Link from "next/link";
import { IconInstagram, IconMail, IconPhone, IconPin, IconShield } from "@/components/icons";
import { NewsletterForm } from "@/components/newsletter-form";
import { SHOP_PHONE } from "@/lib/utils";

const quickLinks = [
  { href: "/shop", label: "فروشگاه" },
  { href: "/shop?sort=new", label: "جدیدترین‌ها" },
  { href: "/shop?sale=1", label: "حراج آخر فصل" },
  { href: "/shop?sort=popular", label: "پرفروش‌ترین‌ها" },
  { href: "/track", label: "پیگیری سفارش" },
];

const serviceLinks = [
  { href: "/cart", label: "سبد خرید" },
  { href: "/checkout", label: "تسویه‌حساب" },
  { href: "/#about", label: "درباره بوتیک ژاو" },
  { href: "/#faq", label: "ارسال و مرجوعی" },
  { href: "/#contact", label: "تماس با ما" },
];

export function Footer() {
  return (
    <footer id="contact" className="mt-20 bg-ink-900 text-cream-100">
      <div className="container-shop grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-2xl font-black">
            بوتیک <span className="text-blush-400">ژاو</span>
          </p>
          <p className="mt-1 text-[10px] font-semibold tracking-[0.3em] text-gold-400">
            ZHAV BOUTIQUE
          </p>
          <p className="mt-4 text-sm leading-7 text-cream-100/70">
            ژاو یعنی خالص. از سال ۱۳۹۸ پوشاک زنانه را با پارچه‌های طبیعی، دوخت دقیق و طراحی
            بی‌زمان تولید می‌کنیم؛ کم‌تعداد، اما ماندگار.
          </p>
          <div className="mt-5 flex items-center gap-2">
            <a
              href="#"
              aria-label="اینستاگرام بوتیک ژاو"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-blush-600"
            >
              <IconInstagram className="h-4.5 w-4.5" />
            </a>
            <a
              href="mailto:hello@zhav.shop"
              aria-label="ایمیل بوتیک ژاو"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-blush-600"
            >
              <IconMail className="h-4.5 w-4.5" />
            </a>
            <a
              href="tel:+982191002233"
              aria-label="تلفن بوتیک ژاو"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-blush-600"
            >
              <IconPhone className="h-4.5 w-4.5" />
            </a>
          </div>
        </div>

        <div>
          <h3 className="mb-4 font-extrabold text-cream-50">دسترسی سریع</h3>
          <ul className="space-y-2.5 text-sm text-cream-100/70">
            {quickLinks.map((l) => (
              <li key={l.href + l.label}>
                <Link href={l.href} className="transition-colors hover:text-gold-400">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-extrabold text-cream-50">خدمات مشتریان</h3>
          <ul className="space-y-2.5 text-sm text-cream-100/70">
            {serviceLinks.map((l) => (
              <li key={l.href + l.label}>
                <Link href={l.href} className="transition-colors hover:text-gold-400">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-5 space-y-2 text-xs text-cream-100/60">
            <p className="flex items-start gap-2">
              <IconPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
              تهران، خیابان ولیعصر، کوچهٔ نگارستان، پلاک ۱۲
            </p>
            <p className="flex items-center gap-2">
              <IconPhone className="h-4 w-4 shrink-0 text-gold-400" />
              {SHOP_PHONE}
            </p>
          </div>
        </div>

        <div>
          <h3 className="mb-4 font-extrabold text-cream-50">خبرنامه ژاو</h3>
          <p className="mb-4 text-sm leading-6 text-cream-100/70">
            اول از همه از کالکشن‌های جدید و حراج‌های خصوصی باخبر شوید.
          </p>
          <NewsletterForm />
          <div className="mt-6 flex items-center gap-3">
            <div className="flex h-16 w-16 flex-col items-center justify-center gap-1 rounded-xl border border-white/15 bg-white/5 text-center">
              <IconShield className="h-5 w-5 text-gold-400" />
              <span className="text-[8px] leading-3 text-cream-100/70">نماد اعتماد<br />الکترونیکی</span>
            </div>
            <div className="flex h-16 w-16 flex-col items-center justify-center gap-1 rounded-xl border border-white/15 bg-white/5 text-center">
              <span className="text-lg font-black text-gold-400">✓</span>
              <span className="text-[8px] leading-3 text-cream-100/70">ساماندهی<br />کسب‌وکار</span>
            </div>
            <div className="flex h-16 w-16 flex-col items-center justify-center gap-1 rounded-xl border border-white/15 bg-white/5 text-center">
              <span className="text-lg font-black text-gold-400">۷</span>
              <span className="text-[8px] leading-3 text-cream-100/70">روز ضمانت<br />بازگشت</span>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-shop flex flex-col items-center justify-between gap-3 py-5 text-xs text-cream-100/50 sm:flex-row">
          <p>© ۱۴۰۵ بوتیک ژاو — تمامی حقوق محفوظ است.</p>
          <p>
            پرداخت امن از طریق درگاه‌های عضو <span className="font-bold text-cream-100/70">شاپرک</span>
            <span className="mx-2 text-white/20">|</span>
            طراحی فروشگاه با الهام از وردپرس و ووکامرس
          </p>
        </div>
      </div>
    </footer>
  );
}