"use client";

import { IconMinus, IconPlus } from "@/components/icons";
import { faNum } from "@/lib/utils";

export function QtyStepper({
  value,
  onChange,
  max,
  small,
}: {
  value: number;
  onChange: (v: number) => void;
  max: number;
  small?: boolean;
}) {
  const btn = `flex items-center justify-center text-ink-500 transition-colors hover:bg-cream-100 hover:text-ink-900 disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer disabled:cursor-not-allowed ${
    small ? "h-7 w-7" : "h-11 w-10"
  }`;
  return (
    <div
      className={`inline-flex items-center overflow-hidden rounded-xl border border-cream-300 bg-white ${
        small ? "" : "shadow-sm"
      }`}
    >
      <button
        type="button"
        aria-label="کاهش تعداد"
        className={btn}
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <IconMinus className="h-3.5 w-3.5" />
      </button>
      <span
        className={`text-center font-bold tabular-fa ${small ? "w-8 text-sm" : "w-10 text-base"}`}
      >
        {faNum(value)}
      </span>
      <button
        type="button"
        aria-label="افزایش تعداد"
        className={btn}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <IconPlus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}