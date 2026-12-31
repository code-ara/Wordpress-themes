import { Check } from "lucide-react";
import { toFaDigits } from "@/lib/format";

const STEPS = ["سبد خرید", "جزئیات پرداخت", "تکمیل سفارش"];

export function CheckoutSteps({ current }: { current: 0 | 1 | 2 }) {
  return (
    <ol className="mx-auto mb-10 flex max-w-2xl items-center justify-between gap-2">
      {STEPS.map((label, i) => (
        <li key={label} className="flex flex-1 items-center gap-2 last:flex-none">
          <span className="flex items-center gap-2">
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                i < current ? "bg-brand-500 text-white" : i === current ? "bg-ink text-white" : "bg-stone-200 text-stone-500"
              }`}
            >
              {i < current ? <Check size={16} /> : toFaDigits(i + 1)}
            </span>
            <span className={`hidden text-sm font-semibold sm:inline ${i <= current ? "text-ink" : "text-stone-400"}`}>
              {label}
            </span>
          </span>
          {i < STEPS.length - 1 && <span className={`h-px flex-1 ${i < current ? "bg-brand-500" : "bg-stone-200"}`} />}
        </li>
      ))}
    </ol>
  );
}
