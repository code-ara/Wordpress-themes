import { useEffect, useMemo, useState } from "react";
import { Flame, ShoppingBag, Star } from "lucide-react";
import { PRODUCTS, type Product } from "../data/products";
import { faNum } from "../utils/format";

const DEAL_PRICE = 79_900_000;

function useCountdown(target: number) {
  const [left, setLeft] = useState(target - Date.now());
  useEffect(() => {
    const t = setInterval(() => setLeft(Math.max(0, target - Date.now())), 1000);
    return () => clearInterval(t);
  }, [target]);
  const s = Math.floor(left / 1000);
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
  };
}

export default function Offer({ onAdd }: { onAdd: (p: Product) => void }) {
  const deal = PRODUCTS.find((p) => p.id === 11) ?? PRODUCTS[0];
  const target = useMemo(() => Date.now() + (2 * 24 * 3600 + 11 * 3600 + 24 * 60) * 1000, []);
  const { days, hours, minutes, seconds } = useCountdown(target);

  const units = [
    { v: days, l: "روز" },
    { v: hours, l: "ساعت" },
    { v: minutes, l: "دقیقه" },
    { v: seconds, l: "ثانیه" },
  ];

  return (
    <section id="offer" className="relative scroll-mt-24 overflow-hidden bg-ink-950 py-16 text-cream-50 lg:py-24">
      <div className="pattern-lattice absolute inset-0 opacity-60" />
      <div className="absolute -left-32 top-0 h-96 w-96 rounded-full bg-gold-500/15 blur-3xl" />
      <div className="absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-wine-600/10 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
        {/* image */}
        <div className="relative order-2 lg:order-1">
          <div className="absolute -inset-3 rounded-[2.2rem] border border-gold-500/25" />
          <img
            src={deal.image}
            alt={deal.name}
            className="relative aspect-[4/3] w-full rounded-[2rem] object-cover shadow-2xl"
          />
          <span className="absolute right-5 top-5 flex items-center gap-1.5 rounded-full bg-wine-600 px-3.5 py-1.5 text-xs font-black text-white shadow-xl shadow-wine-600/40">
            <Flame className="h-4 w-4" />
            ۱۷٪ تخفیف
          </span>
          <div className="absolute bottom-5 left-5 rounded-2xl bg-ink-950/70 px-4 py-3 backdrop-blur-md">
            <p className="text-[10px] font-semibold text-cream-100/60">فروش این پیشنهاد</p>
            <div className="mt-1.5 h-2 w-44 overflow-hidden rounded-full bg-white/15">
              <div className="h-full w-[78%] rounded-full bg-gradient-to-l from-gold-300 to-gold-600" />
            </div>
            <p className="mt-1.5 text-[11px] font-bold text-gold-300">۷۸٪ فروخته شده — فقط ۹ عدد باقی مانده!</p>
          </div>
        </div>

        {/* content */}
        <div className="order-1 lg:order-2">
          <p className="flex items-center gap-2 text-xs font-bold tracking-wide text-gold-400">
            <span className="h-px w-8 bg-gold-500" />
            پیشنهاد شگفت‌انگیز هفته
          </p>
          <h2 className="mt-4 text-3xl font-black leading-snug sm:text-[2.6rem] sm:leading-[1.3]">
            گردنبند الماس «امپراتور»
            <br />
            <span className="gold-shine">فقط تا پایان این هفته</span>
          </h2>

          <div className="mt-4 flex items-center gap-2 text-sm text-cream-100/70">
            <span className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-gold-400 text-gold-400" />
              ))}
            </span>
            <b className="text-cream-50">۵٫۰</b> — ۳۷ دیدگاه تأییدشده خریداران
          </div>

          <p className="mt-4 max-w-lg text-sm leading-8 text-cream-100/70">
            شاهکار کارگاه زرّین با الماس تراش برلیان ۰٫۴۰ قیراطی و زنجیر طلای ۱۸ عیار دست‌بافت.
            همراه با شناسنامه بین‌المللی الماس، فاکتور رسمی و جعبه هدیه چوب گردو.
          </p>

          {/* price */}
          <div className="mt-6 flex flex-wrap items-end gap-x-4 gap-y-1">
            <del className="text-lg font-medium text-cream-100/40">{faNum(deal.price)} تومان</del>
            <p className="text-4xl font-black text-gold-300">
              {faNum(DEAL_PRICE)} <span className="text-base font-bold text-cream-100/60">تومان</span>
            </p>
          </div>

          {/* countdown */}
          <div className="mt-8">
            <p className="mb-3 text-xs font-bold text-cream-100/60">زمان باقی‌مانده تا پایان پیشنهاد:</p>
            <div className="flex gap-2.5">
              {units.map((u) => (
                <div
                  key={u.l}
                  className="grid w-[4.4rem] place-items-center rounded-2xl border border-gold-500/25 bg-white/5 px-2 py-3 backdrop-blur-sm"
                >
                  <span className="font-display text-2xl font-bold tabular-nums text-gold-300">
                    {String(u.v).padStart(2, "0")}
                  </span>
                  <span className="mt-0.5 text-[10px] font-semibold text-cream-100/60">{u.l}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              onClick={() => onAdd({ ...deal, price: DEAL_PRICE, oldPrice: deal.price })}
              className="flex items-center gap-2 rounded-full bg-gradient-to-l from-gold-400 to-gold-600 px-7 py-3.5 text-sm font-black text-ink-950 shadow-xl shadow-gold-600/30 transition hover:brightness-110 active:scale-[0.98]"
            >
              <ShoppingBag className="h-5 w-5" />
              افزودن به سبد خرید
            </button>
            <span className="flex items-center rounded-full border border-white/15 px-5 py-3.5 text-xs font-semibold text-cream-100/80">
              امکان خرید اقساطی ۱۲ ماهه بدون بهره
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
