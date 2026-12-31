import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { asset } from "@/lib/paths";

const panels = [
  {
    title: "شبِ مهمان",
    poem: "امشب که سفره پهن می‌شود،\nبشقاب‌های ساده را بگذار پشت سر.",
    text: "سینی برنجی قلم‌زنی و پارچ‌های شیشه برای مهمان‌هایی که دوستشان داریم.",
    cta: "چیدن سفره مهمان",
    ctaHover: "برو به سرو و پذیرایی",
    href: "/shop?category=serveware",
    image: asset("/images/gen/blog-table.jpg"),
    bg: "bg-clay text-paper",
    btnStyle: "bg-paper text-ink hover:bg-night hover:text-paper border-paper",
  },
  {
    title: "چایِ عصر",
    poem: "ساعت شش که سایه‌ها کش می‌آیند،\nبوی هل از قوری مسی برمی‌خیزد.",
    text: "قوری‌های مس قلم‌دار، استکان‌های کمرباریک و نعلبکی‌های برنجی.",
    cta: "تماشای سرویس‌های چای",
    ctaHover: "ورود به اتاق چای",
    href: "/shop?category=coffee-tea",
    image: asset("/images/gen/tea-set.jpg"),
    bg: "bg-sage-deep text-paper",
    btnStyle: "bg-paper text-ink hover:bg-night hover:text-paper border-paper",
  },
  {
    title: "آشِ مادر",
    poem: "آهسته بپز، با لعابِ خاک،\nکه طعمِ خوب عجله‌اش نمی‌شود.",
    text: "سرویس‌های سرامیک پخته‌شده در کوره‌های ۱۲۴۰ درجه‌ی لالجین، بدون سرب.",
    cta: "انتخاب سرامیک لالجین",
    ctaHover: "برو به سرامیک و سفال",
    href: "/shop?category=ceramic",
    image: asset("/images/gen/ceramic-set.jpg"),
    bg: "bg-paper text-ink border border-ink",
    btnStyle: "bg-ink text-paper hover:bg-clay border-ink",
  },
];

export function ThreePanels() {
  return (
    <section className="border-b border-ink bg-paper py-20 md:py-28">
      <div className="mx-auto max-w-[1360px] px-5 md:px-10">
        <div className="grid gap-8 lg:grid-cols-3">
          {panels.map((p, i) => (
            <Reveal key={p.title} delay={i * 130}>
              <article
                className={`group flex h-full flex-col overflow-hidden p-7 transition-transform duration-300 hover:-translate-y-2 ${p.bg}`}
              >
                <div className="overflow-hidden border border-current/30">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.image}
                    alt={p.title}
                    loading="lazy"
                    className="aspect-[16/11] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>

                <h3 className="mt-7 font-serif text-4xl font-bold">{p.title}</h3>
                <p className="mt-4 whitespace-pre-line font-serif text-xl leading-9 opacity-95">
                  {p.poem}
                </p>
                <p className="mt-3 text-xs leading-6 opacity-80">{p.text}</p>

                <div className="mt-8 pt-2">
                  <Link
                    href={p.href}
                    className={`inline-flex items-center gap-4 border px-6 py-3.5 text-xs font-bold transition-colors duration-300 ${p.btnStyle}`}
                  >
                    <span className="slide-btn-label">
                      <span>{p.cta}</span>
                      <span>{p.ctaHover}</span>
                    </span>
                    <ArrowLeft className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:-translate-x-1.5" />
                  </Link>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
