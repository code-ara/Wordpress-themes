"use client";

import { useEffect, useState } from "react";
import { TrendingDown, TrendingUp, RefreshCw } from "lucide-react";
import { toFa } from "@/lib/shop";

interface Prices {
  gold18: number;
  gold24: number;
  coin: number;
  halfCoin: number;
  dollar: number;
  ounce: number;
  updatedAt: string;
}

export default function GoldTicker() {
  const [prices, setPrices] = useState<Prices | null>(null);
  const [prev, setPrev] = useState<Prices | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchPrices = async () => {
    try {
      const res = await fetch("/api/gold-price", { cache: "no-store" });
      const data = await res.json();
      setPrev(prices);
      setPrices(data);
      setLoading(false);
    } catch {}
  };

  useEffect(() => {
    fetchPrices();
    const t = setInterval(fetchPrices, 8000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const Arrow = ({ cur, old }: { cur?: number; old?: number }) => {
    if (cur == null || old == null || cur === old) return null;
    return cur > old ? (
      <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
    ) : (
      <TrendingDown className="h-3.5 w-3.5 text-rose-400" />
    );
  };

  const Item = ({ label, value, old, unit = "تومان" }: { label: string; value?: number; old?: number; unit?: string }) => (
    <div className="flex items-center gap-2 whitespace-nowrap">
      <span className="text-amber-200/70">{label}</span>
      <span className="font-bold text-amber-50">{value != null ? toFa(value) : "—"}</span>
      <span className="text-amber-200/50 text-[11px]">{unit}</span>
      <Arrow cur={value} old={old} />
    </div>
  );

  return (
    <div className="bg-stone-950 text-[13px] border-b border-amber-500/20">
      <div className="mx-auto flex max-w-7xl items-center gap-6 overflow-x-auto px-4 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="flex items-center gap-1.5 font-bold text-amber-400 whitespace-nowrap">
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          قیمت لحظه‌ای طلا
        </div>
        <Item label="طلای ۱۸ عیار" value={prices?.gold18} old={prev?.gold18} />
        <span className="text-amber-500/30">|</span>
        <Item label="طلای ۲۴ عیار" value={prices?.gold24} old={prev?.gold24} />
        <span className="text-amber-500/30">|</span>
        <Item label="سکه امامی" value={prices?.coin} old={prev?.coin} />
        <span className="text-amber-500/30">|</span>
        <Item label="نیم‌سکه" value={prices?.halfCoin} old={prev?.halfCoin} />
        <span className="text-amber-500/30">|</span>
        <Item label="دلار" value={prices?.dollar} old={prev?.dollar} />
        <span className="text-amber-500/30">|</span>
        <Item label="انس جهانی" value={prices?.ounce} old={prev?.ounce} unit="دلار" />
        <span className="mr-auto whitespace-nowrap text-amber-200/50 text-[11px]">
          {prices ? `آخرین بروزرسانی: ${new Date(prices.updatedAt).toLocaleTimeString("fa-IR")}` : ""}
        </span>
      </div>
    </div>
  );
}
