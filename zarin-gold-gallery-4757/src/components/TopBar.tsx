import { TrendingDown, TrendingUp } from "lucide-react";
import { GOLD_TICKER } from "../data/products";

export default function TopBar() {
  const items = [...GOLD_TICKER, ...GOLD_TICKER];
  return (
    <div className="relative overflow-hidden bg-ink-950 text-cream-100">
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 flex items-center gap-2 bg-ink-950 py-1.5 pe-3 ps-4 sm:ps-6">
        <span className="h-2 w-2 animate-pulse-dot rounded-full bg-gold-400" />
        <span className="text-[11px] font-bold tracking-wide text-gold-300 sm:text-xs">قیمت لحظه‌ای طلا و سکه</span>
        <span className="hairline hidden w-10 sm:block" />
      </div>
      <div dir="ltr" className="flex overflow-hidden py-1.5">
        <div className="flex min-w-full shrink-0 animate-marquee items-center">
          {items.map((item, i) => (
            <div key={i} dir="rtl" className="flex items-center gap-2 whitespace-nowrap px-5 text-[11px] sm:text-xs">
              <span className="text-cream-100/60">{item.label}:</span>
              <span className="font-bold text-gold-200">{item.value}</span>
              <span
                className={`flex items-center gap-0.5 font-semibold ${item.change >= 0 ? "text-emerald-400" : "text-rose-400"}`}
              >
                {item.change >= 0 ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
                {Math.abs(item.change).toLocaleString("fa-IR", { minimumFractionDigits: 2 })}٪
              </span>
              <span className="ms-3 h-1 w-1 rounded-full bg-gold-500/50" />
            </div>
          ))}
        </div>
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-ink-950 to-transparent" />
    </div>
  );
}
