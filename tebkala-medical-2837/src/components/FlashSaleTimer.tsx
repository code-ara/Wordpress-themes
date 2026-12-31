"use client";

import React, { useEffect, useState } from "react";
import { toPersianDigits } from "@/lib/format";
import { Clock } from "lucide-react";

export default function FlashSaleTimer() {
  const [secondsLeft, setSecondsLeft] = useState(5 * 3600 + 42 * 60 + 18);

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 6 * 3600));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const hours = Math.floor(secondsLeft / 3600);
  const minutes = Math.floor((secondsLeft % 3600) / 60);
  const seconds = secondsLeft % 60;

  const pad = (n: number) => toPersianDigits(String(n).padStart(2, "0"));

  return (
    <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/25 rounded-xl px-3.5 py-2 text-white">
      <Clock className="w-4 h-4 text-teal-200" />
      <span className="text-xs font-medium text-teal-100">پایان تخفیف:</span>
      <div dir="ltr" className="flex items-center gap-1 font-extrabold text-sm">
        <span className="bg-white text-teal-900 rounded-md px-1.5 py-0.5 min-w-[28px] text-center">
          {pad(hours)}
        </span>
        <span>:</span>
        <span className="bg-white text-teal-900 rounded-md px-1.5 py-0.5 min-w-[28px] text-center">
          {pad(minutes)}
        </span>
        <span>:</span>
        <span className="bg-white text-teal-900 rounded-md px-1.5 py-0.5 min-w-[28px] text-center">
          {pad(seconds)}
        </span>
      </div>
    </div>
  );
}
