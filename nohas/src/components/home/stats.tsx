"use client";

import { useEffect, useRef, useState } from "react";
import { faNum } from "@/lib/format";

const stats = [
  { value: 48, label: "سال کار پیوسته با مس و آتش", suffix: "" },
  { value: 12400, label: "سفره‌ای که در آشپزخانه‌های شما نشسته‌ایم", suffix: "+" },
  { value: 27, label: "استادکار مسگر، سفالگر و تیغه‌ساز", suffix: "" },
  { value: 98, label: "درصد رضایت از سلامت تحویل کالا", suffix: "٪" },
];

export function Stats() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setProgress(1);
      return;
    }
    let raf = 0;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          const start = performance.now();
          const duration = 1800;
          const tick = (now: number) => {
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            setProgress(eased);
            if (t < 1) raf = requestAnimationFrame(tick);
          };
          raf = requestAnimationFrame(tick);
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className="border-b border-ink bg-paper-2 py-16 md:py-20">
      <div ref={ref} className="mx-auto grid max-w-[1360px] grid-cols-2 gap-8 px-5 md:grid-cols-4 md:px-10">
        {stats.map((s, i) => {
          const current = Math.round(s.value * progress);
          return (
            <div
              key={s.label}
              className={`text-center md:text-right ${i < 3 ? "md:border-l md:border-ink/20 md:pl-6" : ""}`}
            >
              <p className="font-serif text-5xl font-bold leading-none text-clay md:text-6xl">
                {faNum(current, s.value >= 1000)}
                {s.suffix}
              </p>
              <p className="mt-4 text-xs font-medium leading-6 text-ink-soft md:text-sm">{s.label}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
