import { testimonials } from "@/data/catalog-data";

export function Ticker() {
  const doubled = [...testimonials, ...testimonials];
  return (
    <section aria-label="دیدگاه مشتریان" className="overflow-hidden border-b border-ink bg-clay py-8 text-paper">
      <div className="marquee-track flex items-center">
        {doubled.map((t, i) => (
          <div key={`${t.name}-${i}`} className="flex shrink-0 items-center">
            <div className="mx-6 w-80 shrink-0 sm:w-[420px]">
              <p className="line-clamp-2 font-serif text-lg leading-8 md:text-xl md:leading-9">«{t.text}»</p>
              <p className="mt-2 text-xs font-bold text-paper/85">
                {t.name} — {t.city} ✦ خرید تأییدشده
              </p>
            </div>
            <span className="mx-2 text-2xl text-gold" aria-hidden="true">
              ✦
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
