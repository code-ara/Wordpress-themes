import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Flame, Hammer, Leaf, ShieldCheck } from "lucide-react";
import { RugSVG } from "@/components/rug-svg";
import { Reveal } from "@/components/reveal";
import { faNum } from "@/lib/format";
import { asset } from "@/lib/paths";

export const metadata: Metadata = {
  title: "قصه‌ی مس و نُحاس — داستان مسی",
  description:
    "قصه‌ی فروشگاه نُحاس از بازار مسگرهای اصفهان تا سفره‌های خانه‌های ایرانی؛ چرا به ظروف دست‌ساز، لعاب بدون سرب و تیغه‌های ماندگار باور داریم.",
};

const milestones = [
  {
    year: "۱۳۵۶",
    title: "یک سندان و یک کارگاه کوچک",
    text: "حاج‌اکبر نُحاس اولین کارگاه سه‌متری خود را در بازار مسگرهای اصفهان باز کرد؛ فقط قابلمه و شیرجوش مسی دست‌کوب.",
  },
  {
    year: "۱۳۷۹",
    title: "لعاب بدون سرب در لالجین",
    text: "همکاری با سفالگران لالجین شکل گرفت؛ استاندارد معدنی لعاب بدون سرب برای نخستین بار در مجموعه ما حاکم شد.",
  },
  {
    year: "۱۳۹۲",
    title: "تیغه‌های زنجان و چوب گردو",
    text: "پیوند با استادکاران تیغه‌سازی زنجان و نجاران شمال، خط جدید چاقو و ابزار و تخته‌های چوب گردو را ساخت.",
  },
  {
    year: "۱۴۰۴",
    title: "از بازار قدیم تا خانه‌های شما",
    text: "امروز ۲۷ استادکار در ۶ کارگاه خانوادگی برای نُحاس می‌سازند و ما بیش از ۱۲ هزار سفره را مستقیم تغذیه می‌کنیم.",
  },
];

const values = [
  {
    icon: Hammer,
    title: "دست کار، نه خط تولید",
    text: "هیچ‌یک از محصولات نُحاس در قالب‌های پرسی سریع ساخته نمی‌شوند. چکش، تراشه چوب و کورهٔ لعاب را به کارتان می‌فروشیم.",
  },
  {
    icon: Leaf,
    title: "متریالی که با غذا رفیق است",
    text: "قلع خوراکی طبیعی، لعاب‌های معدنی فاقد سرب و کادمیوم، روغن گیاهی خوراکی برای چوب و فولاد استاندارد آشپزی.",
  },
  {
    icon: Flame,
    title: "حرارت و صداقت",
    text: "وزن واقعی مس را می‌نویسیم، ضخامت ورق را مخفی نمی‌کنیم و اگر کالایی در خانه شما نشکست، برای همیشه نامش را می‌نویسیم.",
  },
  {
    icon: ShieldCheck,
    title: "میراث، نه مصرف",
    text: "سرویس ما تا وقتی نهاد نمانده است تمام می‌شود. قلع دوباره، تیزی مجدد و تعمیر دسته‌های برنجی بخشی از تعهد ماست.",
  },
];

export default function AboutPage() {
  return (
    <div className="bg-paper">
      {/* قهرمان تاریک داستان مسی */}
      <section className="relative overflow-hidden bg-night py-20 text-paper md:py-32">
        <div className="pointer-events-none absolute -left-40 -top-40 opacity-20">
          <RugSVG className="animate-rug h-[700px] w-[700px]" />
        </div>

        <div className="relative mx-auto max-w-[1360px] px-5 md:px-10">
          <div className="grid items-center gap-14 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-bold tracking-widest text-gold">قصه‌ی ما • داستان مسی</p>
              <h1 className="mt-4 font-serif text-5xl font-bold leading-[1.15] md:text-7xl">
                نُحاس یعنی مس؛
                <br />
                مس یعنی ماندگاری
              </h1>
              <p className="mt-7 text-sm leading-8 text-paper/80 md:text-base md:leading-9">
                «نُحاس» در زبان کهن ما یعنی مس؛ همان فلزی که قرن‌ها پیش از همهٔ فلزهای گران‌تر، در آشپزخانه‌های ما به شکل قابلمه، سینی، تشت و گازی درآمد. این فروشگاه با یک باور ساده ساخته شد: آشپزخانه‌ای که بوی خوب می‌دهد، نیازی به وسایل یک‌بارمصرف و بی‌روح ندارد.
              </p>
              <p className="mt-4 text-sm leading-8 text-paper/70">
                هر وسیله‌ای که در فروشگاه نُحاس می‌بینید را یا خودمان در کارگاه‌های اصفهان و لالجین چکش زده و لعاب داده‌ایم، یا از کارگاه‌هایی خریده‌ایم که صاحبانش را از پشت چکش و کوره می‌شناسیم. ما دست استاد را می‌خریم، نه قیمت آخر خط کارخانه را.
              </p>
              <div className="mt-10 flex flex-wrap gap-4">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 border border-paper bg-clay px-8 py-4 text-sm font-bold text-paper transition-colors hover:bg-paper hover:text-ink"
                >
                  دیدن کالاهای کارگاه
                  <ArrowLeft className="h-4 w-4" />
                </Link>
                <Link
                  href="/product/sufreh-kashan-copper"
                  className="border border-paper/40 px-8 py-4 text-sm font-bold text-paper hover:bg-paper hover:text-ink"
                >
                  تماشای محصول امضا (کاشان)
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset("/images/gen/story-atelier.jpg")}
                  alt="فضای کارگاه و آشپزخانه نُحاس در اصفهان"
                  className="aspect-[4/4.5] w-full border-2 border-gold/70 object-cover hard-shadow-clay"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* عددهای داستان */}
      <section className="border-y border-ink bg-clay py-10 text-paper">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-center gap-x-16 gap-y-6 px-5 text-center">
          <div>
            <p className="font-serif text-4xl font-bold">{faNum(48)}</p>
            <p className="text-xs text-paper/85">سال ساخت دست</p>
          </div>
          <div>
            <p className="font-serif text-4xl font-bold">{faNum(27)}</p>
            <p className="text-xs text-paper/85">استادکار ثابت</p>
          </div>
          <div>
            <p className="font-serif text-4xl font-bold">{faNum(6)}</p>
            <p className="text-xs text-paper/85">درب و دسته‌بندی تخصصی</p>
          </div>
          <div>
            <p className="font-serif text-4xl font-bold">{faNum(24)}</p>
            <p className="text-xs text-paper/85">کالای امضاشده</p>
          </div>
        </div>
      </section>

      {/* ارزش‌های ما */}
      <section className="py-20 md:py-28">
        <div className="mx-auto max-w-[1360px] px-5 md:px-10">
          <Reveal>
            <h2 className="text-center font-serif text-4xl font-bold md:text-6xl">چهار تعهدِ مسی ما</h2>
          </Reveal>
          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v, i) => (
              <Reveal key={v.title} delay={i * 90}>
                <div className="h-full border border-ink bg-paper p-7 transition-transform hover:-translate-y-1 hard-shadow-sm">
                  <div className="flex h-12 w-12 items-center justify-center border border-ink bg-sage/25">
                    <v.icon className="h-6 w-6 text-clay" />
                  </div>
                  <h3 className="mt-5 font-serif text-2xl font-bold">{v.title}</h3>
                  <p className="mt-3 text-xs leading-7 text-ink-soft md:text-sm md:leading-8">{v.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* تاریخچه */}
      <section className="border-y border-ink bg-paper-2 py-20 md:py-28">
        <div className="mx-auto max-w-[1360px] px-5 md:px-10">
          <div className="grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="font-serif text-4xl font-bold leading-tight md:text-5xl">چهار پای ثابت در تاریخ کوچک ما</h2>
              <p className="mt-4 text-sm leading-8 text-ink-soft">
                هر استادکار امروز در نُحاس هم‌کوره یا هم‌سندان سابقش بوده است؛ ما زنجیره‌ی واسطه‌ها را کوتاه می‌کنیم تا حق استادکار کامل به دستش برسد و شما هم نرخ منصفانه بپردازید.
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={asset("/images/gen/workshop.jpg")}
                alt="کارگاه مسی نُحاس"
                loading="lazy"
                className="mt-8 aspect-[4/3] w-full border border-ink object-cover hard-shadow-clay"
              />
            </div>
            <div className="space-y-6 lg:col-span-7">
              {milestones.map((m, i) => (
                <Reveal key={m.year} delay={i * 80}>
                  <div className="flex flex-col gap-4 border border-ink bg-paper p-6 sm:flex-row sm:items-center sm:gap-8">
                    <span className="shrink-0 font-serif text-4xl font-bold text-clay">{m.year}</span>
                    <div>
                      <h3 className="font-serif text-2xl font-bold">{m.title}</h3>
                      <p className="mt-2 text-sm leading-7 text-ink-soft">{m.text}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* دعوت پایانی */}
      <section className="bg-night py-20 text-center text-paper">
        <p className="font-serif text-3xl font-bold md:text-5xl">یک سفره با نُحاس شروع کنید</p>
        <p className="mx-auto mt-4 max-w-lg text-sm text-paper/70">
          ۲۴ قطعه‌ی امضا در شش دسته — برای خانه خودتان یا برای کسی که دوستش دارید.
        </p>
        <Link
          href="/shop"
          className="mt-8 inline-flex items-center gap-2 border border-paper bg-clay px-9 py-4 text-sm font-bold text-paper hover:bg-paper hover:text-ink"
        >
          رفتن به فروشگاه
          <ArrowLeft className="h-4 w-4" />
        </Link>
      </section>
    </div>
  );
}
