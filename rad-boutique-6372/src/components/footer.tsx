import Link from "next/link";
import { ClockIcon, PhoneIcon, PinIcon } from "@/components/icons";
import { NewsletterForm } from "@/components/newsletter-form";
import { Tape } from "@/components/tape";
import { persianSeasonLabel } from "@/lib/format";
import { STORE } from "@/lib/shop-config";

export function Footer({ categories }: { categories: { slug: string; name: string }[] }) {
  const year = persianSeasonLabel().split(" ")[1];
  return (
    <footer className="on-dark mt-20 bg-flannel text-chalk">
      <Tape />
      <div className="pinstripe">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:py-16">
          <div className="lg:col-span-4">
            <p className="display text-6xl font-bold">راد</p>
            <p className="mt-4 max-w-sm text-[15px] text-white/70">
              پوشاک مردانه با دوخت دقیق و اصلاح سایز رایگان. در فروشگاه خیابان ولیعصر یا همین‌جا، با ارسال به همهٔ
              استان‌ها.
            </p>
            <div className="mt-8 max-w-sm">
              <p className="display text-2xl">از کلکسیون تازه زودتر باخبر شوید</p>
              <div className="mt-3">
                <NewsletterForm />
              </div>
            </div>
          </div>

          <nav aria-label="دسته‌بندی‌ها" className="lg:col-span-2 lg:col-start-6">
            <h2 className="text-sm font-semibold text-tape">فروشگاه</h2>
            <ul className="mt-4 space-y-2.5 text-[15px] text-white/75">
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link href={`/shop?cat=${c.slug}`} className="transition-colors hover:text-white">
                    {c.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/shop?sale=1" className="transition-colors hover:text-white">
                  حراج
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label="خدمات مشتریان" className="lg:col-span-2">
            <h2 className="text-sm font-semibold text-tape">خدمات مشتریان</h2>
            <ul className="mt-4 space-y-2.5 text-[15px] text-white/75">
              <li>
                <Link href="/track" className="transition-colors hover:text-white">
                  پیگیری سفارش
                </Link>
              </li>
              <li>
                <Link href="/about#shipping" className="transition-colors hover:text-white">
                  ارسال و مرجوعی
                </Link>
              </li>
              <li>
                <Link href="/about#atelier" className="transition-colors hover:text-white">
                  آتلیهٔ اصلاح سایز
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition-colors hover:text-white">
                  درباره راد
                </Link>
              </li>
              <li>
                <Link href="/cart" className="transition-colors hover:text-white">
                  سبد خرید
                </Link>
              </li>
            </ul>
          </nav>

          <div className="lg:col-span-3">
            <h2 className="text-sm font-semibold text-tape">فروشگاه حضوری</h2>
            <ul className="mt-4 space-y-3.5 text-[15px] text-white/75">
              <li className="flex gap-3">
                <PinIcon className="mt-1 h-5 w-5 shrink-0 text-white/45" />
                <span>{STORE.address}</span>
              </li>
              <li className="flex gap-3">
                <PhoneIcon className="mt-1 h-5 w-5 shrink-0 text-white/45" />
                <a href={STORE.phoneHref} dir="ltr" className="transition-colors hover:text-white">
                  {STORE.phone}
                </a>
              </li>
              <li className="flex gap-3">
                <ClockIcon className="mt-1 h-5 w-5 shrink-0 text-white/45" />
                <span>{STORE.hours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-[13px] text-white/50 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <p>© {year} بوتیک مردانه راد. همهٔ حقوق محفوظ است.</p>
            <Link href="/admin" className="transition-colors hover:text-white">
              ورود به پیشخوان مدیریت
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
