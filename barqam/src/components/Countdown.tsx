"use client";

import { useEffect, useState } from "react";
import { toFa } from "@/lib/format";

function endOfToday() {
  const d = new Date();
  d.setHours(23, 59, 59, 999);
  return d.getTime();
}

function parts(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    hours: Math.floor(total / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

export function Countdown({ compact = false }: { compact?: boolean }) {
  // رندر اول (سرور / HTML استاتیک) صفر نشان می‌دهد تا با کلاینت ناهمخوان نشود؛
  // پس از mount زمان واقعی تا پایان امروز نمایش داده می‌شود.
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => {
      const next = endOfToday() - Date.now();
      setLeft(next <= 0 ? 0 : next);
    };
    tick();
    const t = window.setInterval(tick, 1000);
    return () => window.clearInterval(t);
  }, []);

  const { hours, minutes, seconds } = parts(left ?? 0);
  const cells = [
    { value: hours, label: "ساعت" },
    { value: minutes, label: "دقیقه" },
    { value: seconds, label: "ثانیه" },
  ];

  return (
    <div className="flex items-center gap-1.5" dir="ltr">
      {cells.map((c, i) => (
        <div key={c.label} className="flex items-center gap-1.5">
          <div
            className={
              compact
                ? "grid h-9 w-9 place-items-center rounded-lg bg-brand-950 text-sm font-black text-accent-300 tabular-nums"
                : "grid h-14 w-14 place-items-center rounded-xl bg-white/12 ring-1 ring-white/15 backdrop-blur"
            }
          >
            <span className={compact ? "" : "text-lg font-black text-white tabular-nums"}>
              {toFa(String(c.value).padStart(2, "0"))}
            </span>
          </div>
          {!compact && (
            <span className="text-[10px] font-semibold text-sand-300">{c.label}</span>
          )}
          {i < cells.length - 1 && (
            <span className={compact ? "text-accent-300" : "text-white/50"}>:</span>
          )}
        </div>
      ))}
    </div>
  );
}
