"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { asset } from "@/lib/format";

const SLIDES = [
  {
    image: "/images/hero-1.jpg",
    eyebrow: "کالکشن جدید فصل",
    title: "استایل مردانه، با امضای آراد",
    text: "کت و شلوار، پیراهن و اکسسوری‌های منتخب با کیفیتی که از اولین لمس حسش می‌کنید.",
    primary: { href: "/shop", label: "مشاهده فروشگاه" },
    secondary: { href: "/shop?sale=1", label: "تخفیف‌های ویژه" },
  },
  {
    image: "/images/hero-2.jpg",
    eyebrow: "دوخت اختصاصی آراد تیلورینگ",
    title: "کت و شلوارهای رسمی تا ۲۰٪ تخفیف",
    text: "پارچه‌های فاستونی ممتاز، برش‌های اسلیم‌فیت و دوخت دستی؛ برای خاص‌ترین لحظات زندگی شما.",
    primary: { href: "/shop?category=suits", label: "خرید کت و شلوار" },
    secondary: { href: "/about", label: "داستان آراد" },
  },
  {
    image: "/images/promo-accessories.jpg",
    eyebrow: "جزئیات، تفاوت را می‌سازند",
    title: "اکسسوری‌های لوکس مردانه",
    text: "ساعت، کمربند و کیف پول چرم طبیعی، کراوات ابریشم و عینک‌های پلاریزه.",
    primary: { href: "/shop?category=accessories", label: "مشاهده اکسسوری‌ها" },
    secondary: { href: "/shop?category=shoes", label: "کفش‌های چرم" },
  },
];

export function HeroSlider() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const go = useCallback((dir: number) => {
    setIndex((i) => (i + dir + SLIDES.length) % SLIDES.length);
  }, []);

  useEffect(() => {
    if (paused) return;
    const t = window.setInterval(() => go(1), 6500);
    return () => window.clearInterval(t);
  }, [paused, go]);

  return (
    <section
      className="relative h-[480px] overflow-hidden bg-ink sm:h-[560px] lg:h-[620px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
    >
      {SLIDES.map((s, i) => (
        <div
          key={s.title}
          className={`absolute inset-0 transition-opacity duration-1000 ${i === index ? "opacity-100" : "pointer-events-none opacity-0"}`}
          aria-hidden={i !== index}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={asset(s.image)}
            alt=""
            className={`absolute inset-0 h-full w-full object-cover transition-transform duration-[7000ms] ${
              i === index ? "scale-105" : "scale-100"
            }`}
          />
          <div className="absolute inset-0 bg-linear-to-l from-black/80 via-black/45 to-black/5" />
          <div className="container-x relative flex h-full items-center">
            {i === index && (
              <div className="max-w-xl text-white">
                <p className="animate-fade-up mb-4 inline-block rounded-full border border-brand-300/50 bg-black/20 px-4 py-1.5 text-xs font-semibold text-brand-200 backdrop-blur">
                  {s.eyebrow}
                </p>
                <h1
                  className="animate-fade-up text-3xl font-black leading-[1.35] sm:text-5xl sm:leading-[1.3]"
                  style={{ animationDelay: "120ms" }}
                >
                  {s.title}
                </h1>
                <p
                  className="animate-fade-up mt-5 max-w-md text-sm leading-7 text-stone-200 sm:text-base sm:leading-8"
                  style={{ animationDelay: "240ms" }}
                >
                  {s.text}
                </p>
                <div className="animate-fade-up mt-8 flex flex-wrap gap-3" style={{ animationDelay: "360ms" }}>
                  <Link href={s.primary.href} className="btn btn-brand px-7">
                    {s.primary.label}
                    <ChevronLeft size={16} />
                  </Link>
                  <Link
                    href={s.secondary.href}
                    className="btn border border-white/40 px-7 text-white backdrop-blur hover:bg-white hover:text-ink"
                  >
                    {s.secondary.label}
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      ))}

      <div className="absolute inset-x-0 bottom-6 flex items-center justify-center gap-2">
        {SLIDES.map((s, i) => (
          <button
            key={s.title}
            onClick={() => setIndex(i)}
            aria-label={`اسلاید ${i + 1}`}
            className={`h-1.5 rounded-full transition-all ${i === index ? "w-10 bg-brand-400" : "w-4 bg-white/50 hover:bg-white"}`}
          />
        ))}
      </div>
      <button
        onClick={() => go(-1)}
        className="absolute right-4 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 text-white backdrop-blur transition hover:bg-white hover:text-ink md:flex"
        aria-label="اسلاید قبلی"
      >
        <ChevronRight size={20} />
      </button>
      <button
        onClick={() => go(1)}
        className="absolute left-4 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 text-white backdrop-blur transition hover:bg-white hover:text-ink md:flex"
        aria-label="اسلاید بعدی"
      >
        <ChevronLeft size={20} />
      </button>
    </section>
  );
}
