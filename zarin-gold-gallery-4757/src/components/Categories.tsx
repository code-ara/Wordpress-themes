import { ArrowLeft } from "lucide-react";
import { CATEGORIES, PRODUCTS, type CategoryKey } from "../data/products";
import { faNum } from "../utils/format";

interface Props {
  onSelect: (c: CategoryKey) => void;
}

export default function Categories({ onSelect }: Props) {
  const countOf = (key: CategoryKey) => PRODUCTS.filter((p) => p.category === key).length;

  const handle = (c: CategoryKey) => {
    onSelect(c);
    document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      {/* heading */}
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-xs font-bold tracking-wide text-gold-600">
            <span className="h-px w-8 bg-gold-500" />
            دسته‌بندی‌های فروشگاه
          </p>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-ink-950 sm:text-4xl">
            خرید بر اساس <span className="text-gold-gradient">دسته‌بندی</span>
          </h2>
        </div>
        <button
          onClick={() => handle("all")}
          className="group flex items-center gap-1.5 text-sm font-bold text-ink-800 transition hover:text-gold-700"
        >
          مشاهده همه محصولات
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-5">
        {CATEGORIES.map((cat, i) => (
          <button
            key={cat.key}
            onClick={() => handle(cat.key)}
            className={`group relative overflow-hidden rounded-[1.6rem] text-start shadow-md shadow-ink-900/5 transition-all duration-500 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-gold-800/20 ${
              i === 0 ? "col-span-2 aspect-[2/1] lg:col-span-1 lg:aspect-[3/4.2]" : "aspect-[3/4.2]"
            }`}
          >
            <img
              src={cat.image}
              alt={cat.label}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/85 via-ink-950/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
              <span className="mb-2 inline-block rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold text-gold-200 backdrop-blur-md">
                {faNum(countOf(cat.key))} محصول
              </span>
              <h3 className="text-base font-black text-white sm:text-lg">{cat.label}</h3>
              <p className="mt-1 hidden text-[11px] leading-5 text-white/70 sm:block">{cat.tagline}</p>
              <span className="mt-3 flex translate-y-1 items-center gap-1 text-[11px] font-bold text-gold-300 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                مشاهده و خرید
                <ArrowLeft className="h-3.5 w-3.5" />
              </span>
            </div>
            <span className="absolute inset-0 rounded-[1.6rem] ring-1 ring-inset ring-white/15 transition group-hover:ring-gold-400/50" />
          </button>
        ))}
      </div>
    </section>
  );
}
