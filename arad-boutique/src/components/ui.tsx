import Link from "next/link";
import { ChevronLeft, Star } from "lucide-react";
import type { ReactNode } from "react";
import { discountPercent, formatNumber, toFaDigits } from "@/lib/format";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex flex-col items-center leading-none" aria-label="بوتیک آراد - صفحه اصلی">
      <span
        dir="ltr"
        className={`ps-[0.35em] font-serif text-[27px] font-semibold tracking-[0.35em] ${light ? "text-white" : "text-ink"}`}
      >
        ARAD
      </span>
      <span className={`mt-1 text-[10px] font-medium tracking-[0.25em] ${light ? "text-brand-300" : "text-brand-600"}`}>
        بوتیک مردانه
      </span>
    </Link>
  );
}

export function Price({
  price,
  salePrice,
  size = "md",
}: {
  price: number;
  salePrice: number | null;
  size?: "sm" | "md" | "lg";
}) {
  const onSale = salePrice != null && salePrice < price;
  const current = onSale ? salePrice : price;
  const main = size === "lg" ? "text-2xl" : size === "sm" ? "text-sm" : "text-[15px]";
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
      {onSale && <del className="text-xs text-stone-400">{formatNumber(price)}</del>}
      <span className={`font-bold text-ink ${main}`}>
        {formatNumber(current)} <span className="text-xs font-normal text-stone-500">تومان</span>
      </span>
      {onSale && size === "lg" && (
        <span className="rounded bg-red-600 px-2 py-0.5 text-xs font-bold text-white">
          {toFaDigits(discountPercent(price, salePrice))}٪ تخفیف
        </span>
      )}
    </div>
  );
}

export function Stars({ rating, size = 14, className = "" }: { rating: number; size?: number; className?: string }) {
  const rounded = Math.round(rating);
  return (
    <div className={`flex items-center gap-0.5 ${className}`} aria-label={`امتیاز ${toFaDigits(rating.toFixed(1))} از ۵`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          className={i <= rounded ? "fill-brand-400 text-brand-400" : "fill-stone-200 text-stone-200"}
        />
      ))}
    </div>
  );
}

export type Crumb = { label: string; href?: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="مسیر" className="flex flex-wrap items-center gap-1 text-[13px] text-stone-500">
      {items.map((c, i) => (
        <span key={`${c.label}-${i}`} className="flex items-center gap-1">
          {i > 0 && <ChevronLeft size={13} className="text-stone-400" />}
          {c.href ? (
            <Link href={c.href} className="transition hover:text-brand-600">
              {c.label}
            </Link>
          ) : (
            <span className="text-ink">{c.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function PageHeader({ title, crumbs, children }: { title: string; crumbs: Crumb[]; children?: ReactNode }) {
  return (
    <div className="border-b border-stone-200 bg-cream">
      <div className="container-x py-8 sm:py-10">
        <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">{title}</h1>
        <div className="mt-3">
          <Breadcrumbs items={crumbs} />
        </div>
        {children}
      </div>
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  href,
  linkLabel = "مشاهده همه",
  light = false,
}: {
  eyebrow?: string;
  title: string;
  href?: string;
  linkLabel?: string;
  light?: boolean;
}) {
  return (
    <div className="mb-8 flex items-end justify-between gap-4">
      <div>
        {eyebrow && (
          <p className={`mb-2 text-xs font-bold tracking-[0.2em] ${light ? "text-brand-300" : "text-brand-600"}`}>
            {eyebrow}
          </p>
        )}
        <h2 className={`text-2xl font-extrabold sm:text-3xl ${light ? "text-white" : "text-ink"}`}>{title}</h2>
      </div>
      {href && (
        <Link
          href={href}
          className={`group flex shrink-0 items-center gap-1 text-sm font-semibold transition ${
            light ? "text-white hover:text-brand-300" : "text-ink hover:text-brand-600"
          }`}
        >
          {linkLabel}
          <ChevronLeft size={16} className="transition group-hover:-translate-x-1" />
        </Link>
      )}
    </div>
  );
}

export function ColorDot({ hex, title, size = 14 }: { hex: string; title?: string; size?: number }) {
  return (
    <span
      title={title}
      className="inline-block rounded-full border border-black/15 shadow-inner"
      style={{ backgroundColor: hex, width: size, height: size }}
    />
  );
}

export function StatusBadge({ label, className }: { label: string; className: string }) {
  return (
    <span className={`inline-flex items-center rounded px-2.5 py-1 text-xs font-medium leading-none ${className}`}>
      {label}
    </span>
  );
}
