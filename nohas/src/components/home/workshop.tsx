import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { asset } from "@/lib/paths";

const steps = [
  {
    num: "۰۱",
    title: "کوبیدن روی سندان",
    text: "ورق مس ۱٫۸ میلی‌متری با بیش از هشت هزار ضربه چکش آرام به فرم می‌رسد؛ این کوبش باعث افزایش استحکام و چقرمگی مس می‌شود.",
  },
  {
    num: "۰۲",
    title: "قلع‌اندودی با خاک رس",
    text: "ظرف از داخل تمیز می‌شود، روی آتش کوره گرم و با پدید آوردن لایه‌ای نازک از قلع خالص، خوراکی و ایمن می‌شود.",
  },
  {
    num: "۰۳",
    title: "امضا و بسته‌بندی کاهی",
    text: "دسته‌های برنجی پیچ می‌شوند، استادکار نامش را با قلم بادام روی کف می‌زند و در کاغذ کرم و کاه پوشال سفره می‌پیچد.",
  },
];

export function Workshop() {
  return (
    <section className="relative overflow-hidden bg-night py-20 text-paper md:py-32">
      {/* درخشش شمع ملایم */}
      <svg className="animate-candle pointer-events-none absolute top-10 left-0 h-[500px] w-[500px]" viewBox="0 0 400 400" aria-hidden="true">
        <defs>
          <filter id="wsGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="70" />
          </filter>
        </defs>
        <circle cx="200" cy="200" r="140" fill="#B45032" opacity="0.28" filter="url(#wsGlow)" />
      </svg>

      <div className="relative mx-auto max-w-[1360px] px-5 md:px-10">
        <div className="grid items-center gap-14 lg:grid-cols-12">
          <Reveal className="lg:col-span-6">
            <div className="relative">
              <div className="overflow-hidden border-2 border-gold/60 hard-shadow-clay">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset("/images/gen/workshop.jpg")}
                  alt="استادکار مس در کارگاه تاریک نُحاس در حال چکش‌کاری قابلمه مسی"
                  loading="lazy"
                  className="aspect-[4/4.3] w-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -left-4 hidden border border-ink bg-paper px-5 py-4 text-ink hard-shadow-sm sm:block md:-left-8">
                <p className="font-serif text-2xl font-bold">کارگاه مسگرهای اصفهان</p>
                <p className="mt-1 text-xs text-ink-soft">شهر مسگران — نورِ شمع و صدای چکش، ساعت ۲۳:۴۰ شب</p>
              </div>
            </div>
          </Reveal>

          <div className="lg:col-span-6">
            <Reveal>
              <p className="text-xs font-bold tracking-widest text-gold">کارگاه تاریک نُحاس</p>
              <h2 className="mt-4 font-serif text-4xl font-bold leading-[1.25] md:text-6xl">
                صدای چکش، تا نیمه‌شب خاموش نمی‌شود
              </h2>
              <p className="mt-6 text-sm leading-8 text-paper/75 md:text-base md:leading-9">
                ما کارخانه‌ی تولید انبوه نداریم؛ یک کارگاه سرپناه‌داشت‌کننده با آتش داریم. هیچ ورق مسی را در پرس هیدرولیک تخت نمی‌کنیم، چون قابلمه‌ای که در پرس تولید می‌شود تنها برای مدتی محکم است؛ قابلمه‌ای که استادکار روی سندان کوبیده، ذرات فلزش فشرده شده‌اند و عمرش با نسل‌ها سنجیده می‌شود.
              </p>
            </Reveal>

            <div className="mt-10 space-y-6">
              {steps.map((s, i) => (
                <Reveal key={s.num} delay={i * 100}>
                  <div className="flex gap-5 border-t border-paper/15 pt-5">
                    <span className="font-serif text-3xl font-bold text-gold">{s.num}</span>
                    <div>
                      <h3 className="font-serif text-xl font-bold text-paper">{s.title}</h3>
                      <p className="mt-2 text-xs leading-7 text-paper/70 md:text-sm">{s.text}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>

            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                href="/about"
                className="inline-flex items-center gap-3 border border-paper bg-paper px-7 py-4 text-sm font-bold text-ink transition-colors hover:bg-clay hover:text-paper"
              >
                قصه‌ی کامل نُحاس
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <Link
                href="/shop?category=mesi"
                className="inline-flex items-center border border-paper/40 px-7 py-4 text-sm font-bold text-paper transition-colors hover:bg-paper hover:text-ink"
              >
                ظروف مس کارگاه
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
