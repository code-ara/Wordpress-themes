"use client";

import Link from "next/link";
import { ArrowDown, ArrowLeft, Flame, Plus, ShieldCheck } from "lucide-react";
import { RugSVG } from "@/components/rug-svg";
import { products } from "@/data/catalog-data";
import { faNum, priceFa } from "@/lib/format";
import { useShop } from "@/components/shop-provider";

export function Hero() {
  const { addToCart } = useShop();
  const featured = products[0]; // سرویس قابلمه مسی کاشان

  return (
    <section className="relative flex min-h-[calc(100svh-106px)] flex-col justify-between overflow-hidden bg-night text-paper">
      {/* فرش چرخان آرام در پس‌زمینه */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
        <div className="relative flex items-center justify-center" style={{ width: "min(1250px, 175vw)", height: "min(1250px, 175vw)" }}>
          <RugSVG className="animate-rug absolute inset-0 h-full w-full opacity-70" />
        </div>
      </div>

      {/* درخشش طلای شمع با تاری گوسی (بدون هیچ گرادیان CSS) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <svg className="animate-candle absolute -top-24 right-[8%] h-[640px] w-[640px]" viewBox="0 0 400 400">
          <defs>
            <filter id="candleBlur1" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="62" />
            </filter>
          </defs>
          <circle cx="200" cy="200" r="150" fill="#C99A45" opacity="0.34" filter="url(#candleBlur1)" />
          <circle cx="200" cy="200" r="75" fill="#F3C969" opacity="0.2" filter="url(#candleBlur1)" />
        </svg>
        <svg className="animate-candle-alt absolute bottom-[-10%] left-[12%] h-[580px] w-[580px]" viewBox="0 0 400 400">
          <defs>
            <filter id="candleBlur2" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="58" />
            </filter>
          </defs>
          <circle cx="200" cy="200" r="150" fill="#B45032" opacity="0.36" filter="url(#candleBlur2)" />
          <circle cx="200" cy="200" r="80" fill="#C99A45" opacity="0.22" filter="url(#candleBlur2)" />
        </svg>
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-[1380px] flex-1 items-center gap-12 px-5 pt-14 pb-10 md:px-10 lg:grid-cols-12 lg:pt-16">
        {/* متن قهرمان */}
        <div className="lg:col-span-8">
          <div className="mb-7 inline-flex items-center gap-2.5 border border-paper/30 bg-night/80 px-4 py-2 text-xs font-medium text-paper/90">
            <Flame className="h-4 w-4 text-gold" />
            <span>از دل بازار مسگرهای اصفهان تا آشپزخانه‌ی شما — از ۱۳۵۶</span>
          </div>

          <h1 className="font-serif font-bold leading-[1.08] tracking-tight">
            <span className="mask-line text-[3.2rem] sm:text-7xl lg:text-[6.4rem]">
              <span className="mask-word" style={{ animationDelay: "0.05s" }}>
                آشپزخانه‌ای از
              </span>
            </span>
            <span className="mask-line mt-1 text-[3.5rem] sm:text-8xl lg:text-[7.4rem]">
              <span className="inline-block">
                <span className="mask-word text-gold" style={{ animationDelay: "0.22s" }}>
                  مس
                </span>
                <span className="mask-word mx-2" style={{ animationDelay: "0.3s" }}>
                  ،
                </span>
                <span className="mask-word" style={{ animationDelay: "0.38s" }}>
                  خاک
                </span>
                <span className="mask-word mx-3 text-paper/70" style={{ animationDelay: "0.46s" }}>
                  و
                </span>
                <span
                  className="mask-word"
                  style={{ animationDelay: "0.54s", color: "#E68A62" }}
                >
                  آتش
                </span>
              </span>
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-base leading-8 text-paper/80 md:text-lg md:leading-9">
            ظروفی که روی شعله با شما حرف می‌زنند؛ مسِ خالص چکش‌خورده، لعاب‌های معدنی بدون سرب و چاقوهایی که تیز می‌مانند. نه برای ویترین، برای زندگی و سفره‌ی هر روز.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              href="/shop"
              className="group inline-flex items-center gap-3 border border-paper bg-clay px-8 py-4 text-sm font-bold text-paper transition-transform hover:-translate-y-1 hard-shadow-gold"
            >
              ورود به فروشگاه
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            </Link>
            <Link
              href="/about"
              className="inline-flex items-center gap-2 border border-paper/60 bg-night/75 px-7 py-4 text-sm font-bold text-paper transition-colors hover:bg-paper hover:text-ink"
            >
              قصه‌ی نُحاس و کارگاه‌ها
            </Link>
          </div>

          <div className="mt-11 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-paper/15 pt-5 text-xs text-paper/75">
            <span className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-gold" />
              مس ۹۹٫۹٪ خالص با قلع خوراکی
            </span>
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              {faNum(24)} کالای دست‌ساز در ۶ دسته
            </span>
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              ۷ روز ضمانت بازگشت بی‌قیدوشرط
            </span>
          </div>
        </div>

        {/* کارت اتاق شعله — پایین چپ */}
        <div className="flex lg:col-span-4 lg:items-end lg:justify-end lg:self-end">
          <div className="w-full max-w-[370px] -rotate-2 border border-paper bg-paper p-4 text-ink hard-shadow-clay transition-transform duration-500 hover:rotate-0">
            <div className="mb-3 flex items-center justify-between border-b border-ink/20 pb-2 text-[11px] font-bold">
              <span className="text-clay">اتاق شعله • انتخاب استاد</span>
              <span className="bg-ink px-2 py-0.5 text-paper">نایاب — فقط {faNum(featured.stock)} دست</span>
            </div>
            <Link href={`/product/${featured.slug}`} className="group block overflow-hidden border border-ink bg-paper-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={featured.images[0]}
                alt={featured.name}
                className="aspect-[16/11] w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </Link>
            <Link href={`/product/${featured.slug}`} className="mt-3 block font-serif text-2xl font-bold leading-8 hover:text-clay">
              {featured.name}
            </Link>
            <p className="mt-1 text-xs text-ink-soft">{featured.subtitle}</p>
            <div className="mt-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-ink-soft line-through">{priceFa(featured.oldPrice ?? 0)}</p>
                <p className="text-lg font-extrabold text-ink">
                  {priceFa(featured.price)} <span className="text-xs font-normal text-ink-soft">تومان</span>
                </p>
              </div>
              <button
                onClick={() =>
                  addToCart({
                    slug: featured.slug,
                    name: featured.name,
                    price: featured.price,
                    image: featured.images[0],
                  })
                }
                className="flex items-center gap-1.5 border border-ink bg-ink px-3.5 py-2.5 text-xs font-bold text-paper transition-colors hover:bg-clay"
              >
                <Plus className="h-3.5 w-3.5" />
                افزودن به سبد
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-center pb-5 text-paper/50">
        <a href="#doors" className="flex items-center gap-2 text-[11px] hover:text-gold">
          به پایین بروید؛ درب‌ها باز می‌شوند
          <ArrowDown className="h-3.5 w-3.5" />
        </a>
      </div>
    </section>
  );
}
