"use client";

import { useEffect, useState } from "react";
import { toFaDigits } from "@/lib/format";

function remainingUntilMidnight() {
  const now = new Date();
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  const diff = Math.max(0, end.getTime() - now.getTime());
  return {
    h: Math.floor(diff / 3_600_000),
    m: Math.floor((diff % 3_600_000) / 60_000),
    s: Math.floor((diff % 60_000) / 1000),
  };
}

export function Countdown() {
  const [time, setTime] = useState<{ h: number; m: number; s: number } | null>(null);

  useEffect(() => {
    setTime(remainingUntilMidnight());
    const t = window.setInterval(() => setTime(remainingUntilMidnight()), 1000);
    return () => window.clearInterval(t);
  }, []);

  const cells: [string, number | null][] = [
    ["ساعت", time?.h ?? null],
    ["دقیقه", time?.m ?? null],
    ["ثانیه", time?.s ?? null],
  ];

  return (
    <div className="flex items-center gap-2" dir="rtl">
      {cells.map(([label, value], i) => (
        <div key={label} className="flex items-center gap-2">
          <div className="flex w-16 flex-col items-center rounded-lg bg-white/10 py-2 ring-1 ring-white/15">
            <span className="text-2xl font-black tabular-nums text-white">
              {value === null ? "--" : toFaDigits(String(value).padStart(2, "0"))}
            </span>
            <span className="text-[10px] text-stone-400">{label}</span>
          </div>
          {i < cells.length - 1 && <span className="text-xl font-bold text-brand-300">:</span>}
        </div>
      ))}
    </div>
  );
}
