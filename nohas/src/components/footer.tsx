"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, MapPin, Phone, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/header";
import { faNum } from "@/lib/format";

export function Footer() {
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);

  const shopLinks = [
    { label: "ظروف مسی دست‌کوب", href: "/shop?category=mesi" },
    { label: "سرامیک و سفال لالجین", href: "/shop?category=ceramic" },
    { label: "سرو و پذیرایی", href: "/shop?category=serveware" },
    { label: "قهوه و چای ایرانی", href: "/shop?category=coffee-tea" },
    { label: "چاقو و ابزار حرفه‌ای", href: "/shop?category=tools" },
    { label: "چوب و تخته‌سرو", href: "/shop?category=wood" },
  ];

  const careLinks = [
    { label: "پیگیری سفارش", href: "/track" },
    { label: "سبد خرید", href: "/cart" },
    { label: "علاقه‌مندی‌های من", href: "/wishlist" },
    { label: "قصه‌ی کارگاه نُحاس", href: "/about" },
    { label: "مجله آشپزخانه", href: "/blog" },
    { label: "قالب وردپرس و ووکامرس", href: "/wordpress" },
  ];

  return (
    <footer className="bg-night text-paper border-t border-ink">
      {/* نوار خبرنامه */}
      <div className="border-b border-paper/15">
        <div className="mx-auto grid max-w-[1360px] gap-8 px-5 py-12 md:px-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-xs font-bold tracking-widest text-gold">نامه‌های آشپزخانه نُحاس</p>
            <h3 className="mt-2 font-serif text-3xl font-bold leading-tight md:text-4xl">
              از کوره‌ها و کارگاه‌ها پیش از همه باخبر شوید
            </h3>
            <p className="mt-2 text-sm leading-7 text-paper/70">
              هر ماه دو نامه؛ یک قصه از دست استادکار، یک دستور پخت خانه‌گرم و کد تخفیف ویژه اعضا. بدون پیامک‌های خسته‌کننده.
            </p>
          </div>
          <div>
            {joined ? (
              <div className="flex items-center gap-3 border border-sage bg-sage/20 px-6 py-5 text-paper">
                <span className="flex h-10 w-10 items-center justify-center bg-sage text-night">
                  <Check className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-bold">شما به نشانیِ مهمان‌های نُحاس اضافه شدید.</p>
                  <p className="mt-1 text-xs text-paper/80">
                    کد خوش‌آمدگویی {faNum(10)} درصدی شما: <strong dir="ltr">NOHAS10</strong>
                  </p>
                </div>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (email.includes("@")) setJoined(true);
                }}
                className="flex flex-col gap-3 sm:flex-row"
              >
                <input
                  type="email"
                  required
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="flex-1 border border-paper/50 bg-night-2 px-5 py-4 text-left text-sm text-paper outline-none placeholder:text-paper/40 focus:border-clay"
                />
                <button
                  type="submit"
                  className="flex items-center justify-center gap-2 border border-paper bg-clay px-7 py-4 text-sm font-bold text-paper transition-colors hover:bg-paper hover:text-ink"
                >
                  عضویت در نامه‌ها
                  <ArrowLeft className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-[1360px] gap-12 px-5 py-16 md:px-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <BrandLogo light />
          <p className="mt-6 max-w-sm text-sm leading-8 text-paper/70">
            نُحاس یعنی مس. ما از ۱۳۵۶ در دل بازار اصفهان ظروف و وسایل آشپزخانه‌ای می‌سازیم که با دست ساخته می‌شوند، با عشق استفاده می‌شوند و به نسل بعد می‌رسند.
          </p>
          <div className="mt-6 space-y-2.5 text-xs text-paper/80">
            <p className="flex items-center gap-2.5">
              <MapPin className="h-4 w-4 text-gold" />
              اصفهان، بازار مسگرها، سرچشمه‌ی نُحاس — فروشگاه مرکزی
            </p>
            <p className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 text-gold" />
              <span dir="ltr">۰۳۱ - ۳۲۲۴ ۸۸۰۰</span> (همه‌روزه ۹ تا ۲۱)
            </p>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-gold hover:underline"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
              <span dir="ltr">@nohas.kitchen</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-3">
          <h4 className="font-serif text-xl font-bold text-gold">درب‌های فروشگاه</h4>
          <ul className="mt-5 space-y-3 text-sm text-paper/80">
            {shopLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition-colors hover:text-gold">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h4 className="font-serif text-xl font-bold text-gold">همراهی مشتری</h4>
          <ul className="mt-5 space-y-3 text-sm text-paper/80">
            {careLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition-colors hover:text-gold">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h4 className="font-serif text-xl font-bold text-gold">اعتماد</h4>
          <div className="mt-5 space-y-3">
            <div className="flex flex-col items-center border border-paper/25 p-3 text-center">
              <ShieldCheck className="h-8 w-8 text-gold" strokeWidth={1.4} />
              <p className="mt-2 text-[11px] font-bold">ضمانت اصالت</p>
              <p className="text-[10px] text-paper/60">کالای کارگاهی</p>
            </div>
            <div className="flex flex-col items-center border border-paper/25 p-3 text-center">
              <svg viewBox="0 0 40 40" className="h-8 w-8 text-gold" fill="none">
                <rect x="3" y="7" width="34" height="26" rx="2" stroke="currentColor" strokeWidth="2" />
                <path d="M3 14h34M9 25h9" stroke="currentColor" strokeWidth="2.5" />
              </svg>
              <p className="mt-2 text-[11px] font-bold">پرداخت امن شاپرک</p>
              <p className="text-[10px] text-paper/60">درگاه زرین‌پال</p>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-paper/15 py-5 text-center text-xs text-paper/55">
        <p>
          © {faNum(1405)} فروشگاه اینترنتی نُحاس — تمامی حقوق محفوظ است. طراحی‌شده با ساختار سازگار ووکامرس (WordPress / WooCommerce Ready).
        </p>
      </div>
    </footer>
  );
}
