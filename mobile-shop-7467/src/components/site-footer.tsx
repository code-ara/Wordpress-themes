import Link from "next/link";
import { STORE } from "@/lib/config";

const features = [
  { icon: "🚚", title: "ارسال سریع", text: "تهران همان روز، شهرستان‌ها ۲ تا ۴ روز کاری" },
  { icon: "🛡️", title: "گارانتی اصالت کالا", text: "تمام محصولات با گارانتی رسمی و ضمانت بازگشت" },
  { icon: "💳", title: "پرداخت امن", text: "پرداخت آنلاین، کارت‌خوان سیار یا کارت به کارت" },
  { icon: "☎️", title: "مشاوره تخصصی", text: "کارشناسان ما تا انتخاب نهایی همراه شما هستند" },
];

export function SiteFooter() {
  return (
    <footer className="mt-16 bg-ink-900 text-white/80">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-6 border-b border-white/10 pb-10 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <div key={feature.title} className="flex items-start gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/10 text-lg">
                {feature.icon}
              </span>
              <div>
                <p className="font-semibold text-white">{feature.title}</p>
                <p className="mt-1 text-xs leading-5 text-white/60">{feature.text}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700">
                📱
              </span>
              <span className="text-base font-extrabold text-white">{STORE.name}</span>
            </div>
            <p className="mt-4 text-xs leading-6 text-white/60">
              {STORE.tagline}. ما از سال ۱۳۹۲ در کنار شما هستیم تا بهترین تجربه خرید گوشی موبایل را
              داشته باشید.
            </p>
          </div>

          <div>
            <p className="mb-4 text-sm font-semibold text-white">دسترسی سریع</p>
            <ul className="space-y-2 text-xs text-white/60">
              <li>
                <Link href="/products" className="transition hover:text-brand-400">
                  همه محصولات
                </Link>
              </li>
              <li>
                <Link href="/products?category=mobile" className="transition hover:text-brand-400">
                  گوشی موبایل
                </Link>
              </li>
              <li>
                <Link href="/products?category=audio" className="transition hover:text-brand-400">
                  هدفون و ایرباد
                </Link>
              </li>
              <li>
                <Link href="/cart" className="transition hover:text-brand-400">
                  سبد خرید
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="mb-4 text-sm font-semibold text-white">خدمات مشتریان</p>
            <ul className="space-y-2 text-xs text-white/60">
              <li>رویه ارسال و تحویل</li>
              <li>شرایط گارانتی و مرجوعی</li>
              <li>راهنمای خرید اقساطی</li>
              <li>سوالات متداول</li>
            </ul>
          </div>

          <div>
            <p className="mb-4 text-sm font-semibold text-white">تماس با ما</p>
            <ul className="space-y-3 text-xs text-white/60">
              <li className="leading-6">{STORE.address}</li>
              <li className="text-sm font-semibold text-white">{STORE.phone}</li>
              <li>{STORE.email}</li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-[11px] text-white/40 sm:flex-row">
          <p>© تمام حقوق برای {STORE.name} محفوظ است.</p>
          <p>ساخته شده با ❤️ به سبک وردپرس · نسخه ۶.۸</p>
        </div>
      </div>
    </footer>
  );
}
