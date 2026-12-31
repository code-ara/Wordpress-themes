import { Eye, Heart, ShoppingBag, Star } from "lucide-react";
import type { Product } from "../data/products";
import { discountPercent, faDec, faNum } from "../utils/format";

interface Props {
  product: Product;
  wished: boolean;
  onAdd: (p: Product) => void;
  onQuickView: (p: Product) => void;
  onToggleWish: (id: number) => void;
}

const BADGES: Record<NonNullable<Product["badge"]>, { label: string; cls: string }> = {
  sale: { label: "پیشنهاد ویژه", cls: "bg-wine-600 text-white" },
  new: { label: "جدید", cls: "bg-gold-500 text-ink-950" },
  bestseller: { label: "پرفروش", cls: "bg-ink-900 text-gold-300" },
  special: { label: "کالکشن خاص", cls: "bg-gradient-to-l from-gold-600 to-gold-400 text-ink-950" },
};

export default function ProductCard({ product: p, wished, onAdd, onQuickView, onToggleWish }: Props) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[1.4rem] border border-ink-900/5 bg-white shadow-sm transition-all duration-500 hover:-translate-y-1.5 hover:border-gold-500/30 hover:shadow-2xl hover:shadow-gold-800/15">
      {/* image */}
      <div className="relative overflow-hidden bg-cream-100">
        <img
          src={p.image}
          alt={p.name}
          loading="lazy"
          className="aspect-[4/4.4] w-full cursor-pointer object-cover transition-transform duration-700 ease-out group-hover:scale-108"
          onClick={() => onQuickView(p)}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/25 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

        {/* badges */}
        <div className="absolute right-3 top-3 flex flex-col items-start gap-1.5">
          {p.oldPrice && (
            <span className="rounded-full bg-wine-600 px-2.5 py-1 text-[11px] font-black text-white shadow-lg shadow-wine-600/30">
              {faNum(discountPercent(p.price, p.oldPrice))}٪ تخفیف
            </span>
          )}
          {p.badge && p.badge !== "sale" && (
            <span className={`rounded-full px-2.5 py-1 text-[11px] font-black shadow-md ${BADGES[p.badge].cls}`}>
              {BADGES[p.badge].label}
            </span>
          )}
        </div>

        {/* wishlist */}
        <button
          onClick={() => onToggleWish(p.id)}
          aria-label="افزودن به علاقه‌مندی‌ها"
          className={`absolute left-3 top-3 grid h-9 w-9 place-items-center rounded-full shadow-md backdrop-blur transition-all duration-300 active:scale-90 ${
            wished ? "bg-wine-600 text-white" : "bg-white/85 text-ink-700 hover:bg-white hover:text-wine-600"
          }`}
        >
          <Heart className={`h-4.5 w-4.5 transition ${wished ? "fill-current" : ""}`} />
        </button>

        {/* quick view */}
        <button
          onClick={() => onQuickView(p)}
          className="absolute inset-x-3 bottom-3 flex translate-y-14 items-center justify-center gap-2 rounded-full bg-ink-950/80 py-2.5 text-xs font-bold text-white opacity-0 backdrop-blur-md transition-all duration-400 hover:bg-ink-950 group-hover:translate-y-0 group-hover:opacity-100"
        >
          <Eye className="h-4 w-4 text-gold-400" />
          مشاهده سریع محصول
        </button>
      </div>

      {/* body */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-gold-600">{p.categoryLabel}</span>
          <span className="flex items-center gap-1 text-[11px] font-semibold text-ink-400">
            <Star className="h-3.5 w-3.5 fill-gold-500 text-gold-500" />
            <b className="text-ink-800">{p.rating.toLocaleString("fa-IR")}</b>({faNum(p.reviews)} دیدگاه)
          </span>
        </div>

        <h3
          onClick={() => onQuickView(p)}
          className="mt-2 line-clamp-2 min-h-12 cursor-pointer text-[15px] font-extrabold leading-6 text-ink-900 transition-colors hover:text-gold-700"
        >
          {p.name}
        </h3>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          <span className="rounded-md bg-cream-100 px-2 py-1 text-[10px] font-bold text-ink-500">
            وزن: {faDec(p.weight)} گرم
          </span>
          <span className="rounded-md bg-cream-100 px-2 py-1 text-[10px] font-bold text-ink-500">
            عیار: {faNum(p.karat)}
          </span>
          {p.stone && (
            <span className="line-clamp-1 max-w-full rounded-md bg-gold-100 px-2 py-1 text-[10px] font-bold text-gold-700">
              {p.stone}
            </span>
          )}
        </div>

        {/* price + add */}
        <div className="mt-auto pt-4">
          <div className="flex items-end justify-between gap-2 border-t border-dashed border-ink-900/10 pt-3.5">
            <div className="leading-tight">
              {p.oldPrice ? (
                <del className="block text-xs font-medium text-ink-400">{faNum(p.oldPrice)} تومان</del>
              ) : (
                <span className="block text-xs text-transparent">.</span>
              )}
              <p className="mt-0.5 text-[17px] font-black text-ink-950">
                {faNum(p.price)} <span className="text-[11px] font-bold text-ink-400">تومان</span>
              </p>
            </div>
          </div>
          <button
            onClick={() => onAdd(p)}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-ink-900 py-3 text-sm font-bold text-cream-50 transition-all duration-300 hover:bg-gradient-to-l hover:from-gold-500 hover:to-gold-600 hover:text-ink-950 hover:shadow-lg hover:shadow-gold-500/30 active:scale-[0.98]"
          >
            <ShoppingBag className="h-4.5 w-4.5" />
            افزودن به سبد خرید
          </button>
        </div>
      </div>
    </article>
  );
}
