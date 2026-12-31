"use client";

import { useEffect, useRef, useState } from "react";
import { pad2 } from "@/lib/utils";

const INITIAL = { d: 2, h: 14, m: 36, s: 12 };

export function Countdown() {
  const target = useRef<number | null>(null);
  const [left, setLeft] = useState(INITIAL);

  useEffect(() => {
    if (target.current === null) {
      target.current =
        Date.now() + ((INITIAL.d * 24 + INITIAL.h) * 3600 + INITIAL.m * 60 + INITIAL.s) * 1000;
    }
    const tick = () => {
      const diff = Math.max(0, Math.floor(((target.current ?? Date.now()) - Date.now()) / 1000));
      setLeft({
        d: Math.floor(diff / 86400),
        h: Math.floor((diff % 86400) / 3600),
        m: Math.floor((diff % 3600) / 60),
        s: diff % 60,
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const cells = [
    { v: left.d, label: "روز" },
    { v: left.h, label: "ساعت" },
    { v: left.m, label: "دقیقه" },
    { v: left.s, label: "ثانیه" },
  ];

  return (
    <div className="flex items-center gap-2" aria-label="زمان باقی‌مانده حراج">
      {cells.map((c, i) => (
        <div key={c.label} className="flex items-center gap-2">
          {i > 0 && <span className="pb-4 text-xl font-black text-gold-400">:</span>}
          <div className="min-w-14 rounded-xl bg-white/10 px-2 py-2 text-center backdrop-blur-sm">
            <div className="text-2xl font-black tabular-fa text-cream-50">{pad2(c.v)}</div>
            <div className="text-[10px] text-cream-100/60">{c.label}</div>
          </div>
        </div>
      ))}
    </div>
  );
}