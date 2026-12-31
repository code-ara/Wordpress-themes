"use client";

import Link from "next/link";
import { useStore } from "@/components/store";
import { CheckIcon, CloseIcon, StarIcon } from "@/components/icons";
import { cn, discountPercent, formatNumber, formatToman } from "@/lib/format";

export function Rating({
  value,
  count,
  size = "sm",
}: {
  value: number;
  count?: number;
  size?: "sm" | "md";
}) {
  const star = size === "sm" ? "h-3.5 w-3.5" : "h-4.5 w-4.5";
  return (
    <span className="inline-flex items-center gap-1">
      <span className="inline-flex items-center gap-0.5 text-accent-400">
        {[1, 2, 3, 4, 5].map((i) => (
          <StarIcon
            key={i}
            filled={value >= i - 0.35}
            className={cn(star, value >= i - 0.35 ? "opacity-100" : "opacity-35")}
          />
        ))}
      </span>
      <span className="text-[11px] font-semibold text-ink-soft tabular-nums">
        {value.toLocaleString("fa-IR", { maximumFractionDigits: 1 })}
      </span>
      {typeof count === "number" && (
        <span className="text-[11px] text-ink-soft/70">
          ({formatNumber(count)} نظر)
        </span>
      )}
    </span>
  );
}

export function DiscountBadge({
  price,
  oldPrice,
}: {
  price: number;
  oldPrice?: number | null;
}) {
  const off = discountPercent(price, oldPrice);
  if (!off) return null;
  return (
    <span className="chip bg-accent-400 text-brand-950">
      {off.toLocaleString("fa-IR")}٪ تخفیف
    </span>
  );
}

export function PriceRow({
  price,
  oldPrice,
  size = "md",
}: {
  price: number;
  oldPrice?: number | null;
  size?: "sm" | "md" | "lg";
}) {
  return (
    <div className="flex flex-col items-end gap-0.5">
      {oldPrice && oldPrice > price ? (
        <span
          className={cn(
            "text-ink-soft/60 line-through tabular-nums",
            size === "lg" ? "text-sm" : "text-xs",
          )}
        >
          {formatNumber(oldPrice)}
        </span>
      ) : null}
      <span
        className={cn(
          "font-bold tabular-nums text-brand-800",
          size === "lg" ? "text-2xl" : size === "md" ? "text-lg" : "text-base",
        )}
      >
        {formatToman(price)}
      </span>
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  href,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  href?: string;
  action?: string;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && (
          <p className="mb-1.5 text-xs font-bold tracking-wide text-accent-600">
            {eyebrow}
          </p>
        )}
        <h2 className="text-xl font-extrabold text-ink md:text-2xl">{title}</h2>
        {description && (
          <p className="mt-1.5 max-w-2xl text-sm text-ink-soft">{description}</p>
        )}
      </div>
      {href && (
        <Link
          href={href}
          className="btn btn-ghost px-4 py-2 text-sm"
          aria-label={action ?? "مشاهده همه"}
        >
          {action ?? "مشاهده همه"}
          <span aria-hidden>←</span>
        </Link>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  icon,
  action,
}: {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="card-soft flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <div className="grid h-16 w-16 place-items-center rounded-2xl bg-sand-100 text-brand-600">
        {icon}
      </div>
      <h3 className="text-lg font-bold text-ink">{title}</h3>
      {description && <p className="max-w-md text-sm text-ink-soft">{description}</p>}
      {action}
    </div>
  );
}

export function Toaster() {
  const { toasts, dismissToast } = useStore();
  return (
    <div className="pointer-events-none fixed bottom-5 left-1/2 z-[80] flex w-[min(92vw,26rem)] -translate-x-1/2 flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className={cn(
            "pointer-events-auto flex animate-fade-up items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold shadow-lg ring-1 backdrop-blur",
            t.tone === "success" &&
              "bg-brand-900/95 text-sand-50 ring-brand-700",
            t.tone === "error" && "bg-rose-700/95 text-white ring-rose-600",
            t.tone === "info" && "bg-ink/90 text-sand-100 ring-ink-soft",
          )}
        >
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/15">
            {t.tone === "error" ? (
              <CloseIcon className="h-3.5 w-3.5" />
            ) : (
              <CheckIcon className="h-3.5 w-3.5" />
            )}
          </span>
          <span className="flex-1">{t.text}</span>
          <button
            type="button"
            onClick={() => dismissToast(t.id)}
            className="opacity-70 transition hover:opacity-100"
            aria-label="بستن اعلان"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
