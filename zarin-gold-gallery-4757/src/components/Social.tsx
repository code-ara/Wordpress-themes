import { Quote, Star } from "lucide-react";
import { LOOKBOOK, TESTIMONIALS } from "../data/products";

export function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export function Testimonials() {
  return (
    <section className="bg-cream-100/60 py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <p className="flex items-center justify-center gap-2 text-xs font-bold tracking-wide text-gold-600">
            <span className="h-px w-8 bg-gold-500" />
            نظرات مشتریان
            <span className="h-px w-8 bg-gold-500" />
          </p>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-ink-950 sm:text-4xl">
            حرف‌هایی از <span className="text-gold-gradient">مشتریان زرّین</span>
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-ink-500">
            بیش از ۱۲٬۵۰۰ مشتری در سراسر کشور، مهم‌ترین لحظه‌های زندگی‌شان را با طلای زرّین جشن گرفته‌اند.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <figure
              key={t.name}
              className={`relative flex flex-col rounded-[1.6rem] border border-ink-900/5 bg-white p-6 shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl hover:shadow-gold-800/10 ${
                i === 1 ? "md:-translate-y-3 md:border-gold-500/30 md:shadow-lg md:shadow-gold-800/10" : ""
              }`}
            >
              <Quote className="absolute left-5 top-5 h-8 w-8 rotate-180 text-gold-500/15" />
              <div className="flex items-center gap-1">
                {Array.from({ length: t.rating }).map((_, s) => (
                  <Star key={s} className="h-4 w-4 fill-gold-500 text-gold-500" />
                ))}
              </div>
              <blockquote className="mt-4 flex-1 text-sm leading-7.5 text-ink-700">«{t.text}»</blockquote>
              <figcaption className="mt-6 flex items-center gap-3 border-t border-dashed border-ink-900/10 pt-4">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-gold-300 to-gold-600 text-sm font-black text-ink-950">
                  {t.name.slice(0, 1)}
                </span>
                <span className="leading-tight">
                  <b className="block text-sm font-extrabold text-ink-900">
                    {t.name} <span className="text-xs font-semibold text-ink-400">— {t.city}</span>
                  </b>
                  <span className="mt-0.5 block text-[11px] text-gold-700">خرید: {t.product}</span>
                </span>
                <span className="ms-auto rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-600 ring-1 ring-emerald-200">
                  خرید تأییدشده
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Lookbook() {
  return (
    <section className="py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-xs font-bold tracking-wide text-gold-600">
              <span className="h-px w-8 bg-gold-500" />
              شبکه‌های اجتماعی
            </p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-ink-950">
              زرّین در <span className="text-gold-gradient">اینستاگرام</span>
            </h2>
          </div>
          <a
            href="#"
            onClick={(e) => e.preventDefault()}
            className="flex items-center gap-2 rounded-full border border-ink-900/10 bg-white px-5 py-2.5 text-sm font-bold text-ink-800 shadow-sm transition hover:border-gold-500/50 hover:text-gold-700"
          >
            <InstagramIcon className="h-4.5 w-4.5 text-gold-600" />
            <span dir="ltr">@zarin.gold</span>
          </a>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {LOOKBOOK.map((img, i) => (
            <a
              key={i}
              href="#"
              onClick={(e) => e.preventDefault()}
              className="group relative overflow-hidden rounded-3xl"
            >
              <img src={img} alt={`گالری اینستاگرام زرین ${i + 1}`} loading="lazy" className="aspect-square w-full object-cover transition-transform duration-700 group-hover:scale-110" />
              <span className="absolute inset-0 grid place-items-center bg-ink-950/55 opacity-0 backdrop-blur-[2px] transition-opacity duration-300 group-hover:opacity-100">
                <InstagramIcon className="h-7 w-7 text-gold-300" />
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
