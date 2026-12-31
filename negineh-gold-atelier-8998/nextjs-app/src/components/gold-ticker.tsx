"use client";

import { formatToman, formatDateTime, toFaDigits } from "@/lib/format";

type RateProps = {
  gram18: number;
  gram21: number;
  gram24: number;
  mesghal: number;
  coin: number;
  changePercent: string;
  source: string;
  updatedAt: string;
};

export function GoldTicker({ rate }: { rate: RateProps }) {
  const up = Number(rate.changePercent) >= 0;
  const items: { label: string; value: number; unit: string }[] = [
    { label: "طلای ۱۸ عیار", value: rate.gram18, unit: "تومان / گرم" },
    { label: "طلای ۲۱ عیار", value: rate.gram21, unit: "تومان / گرم" },
    { label: "طلای ۲۴ عیار", value: rate.gram24, unit: "تومان / گرم" },
    { label: "مثقال طلا", value: rate.mesghal, unit: "تومان" },
    { label: "سکه تمام", value: rate.coin, unit: "تومان" },
  ];

  return (
    <div className="border-b border-gold-800 bg-gradient-to-l from-gold-900 via-gold-800 to-gold-900 text-gold-100">
      <div className="container-shop flex items-center gap-4 py-2 text-[13px]">
        <span className="hidden shrink-0 items-center gap-2 rounded-lg bg-black/25 px-3 py-1 font-black sm:flex">
          <span className="h-2 w-2 animate-pulse rounded-full bg-gold-300" />
          نرخ لحظه‌ای طلا
        </span>
        <div className="flex-1 overflow-hidden">
          <div className="marquee-track">
            {[0, 1].map((dup) => (
              <span key={dup} className="flex items-center gap-8">
                {items.map((item) => (
                  <span key={`${dup}-${item.label}`} className="flex items-center gap-2">
                    <span className="text-gold-300">{item.label}:</span>
                    <span className="font-bold">{formatToman(item.value)}</span>
                    <span className="text-gold-200/70">{item.unit}</span>
                  </span>
                ))}
                <span className="flex items-center gap-1 font-bold">
                  <span className={up ? "text-emerald-300" : "text-rose-300"}>
                    {up ? "▲" : "▼"} {toFaDigits(Math.abs(Number(rate.changePercent)))}٪
                  </span>
                  <span className="text-gold-200/70">تغییر روزانه</span>
                </span>
              </span>
            ))}
          </div>
        </div>
        <span className="hidden shrink-0 text-[11px] text-gold-200/80 lg:block">
          به‌روزرسانی: {formatDateTime(rate.updatedAt)} — {rate.source}
        </span>
      </div>
    </div>
  );
}
