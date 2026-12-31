"use client";

import { MinusIcon, PlusIcon } from "@/components/icons";
import { toFa } from "@/lib/format";

export function QtyStepper({
  value,
  max,
  onChange,
  label,
  compact = false,
}: {
  value: number;
  max: number;
  onChange: (next: number) => void;
  label: string;
  compact?: boolean;
}) {
  const box = compact ? "h-9 w-9" : "h-12 w-12";
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex items-center rounded-[3px] border border-line bg-white"
    >
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label="یکی بیشتر"
        className={`${box} grid cursor-pointer place-items-center text-ink transition-colors hover:bg-cloth disabled:cursor-not-allowed disabled:text-muted/50 disabled:hover:bg-transparent`}
      >
        <PlusIcon className="h-4 w-4" />
      </button>
      <span
        aria-live="polite"
        className={`${compact ? "w-8 text-sm" : "w-10 text-base"} text-center font-semibold tabular-nums`}
      >
        {toFa(value)}
      </span>
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= 1}
        aria-label="یکی کمتر"
        className={`${box} grid cursor-pointer place-items-center text-ink transition-colors hover:bg-cloth disabled:cursor-not-allowed disabled:text-muted/50 disabled:hover:bg-transparent`}
      >
        <MinusIcon className="h-4 w-4" />
      </button>
    </div>
  );
}
