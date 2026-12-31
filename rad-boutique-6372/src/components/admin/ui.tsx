import type { ReactNode } from "react";
import { statusLabel } from "@/lib/shop-config";

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-tape/35 text-ink",
  processing: "bg-[#dfe6f2] text-[#23406e]",
  shipped: "bg-[#e3e0f1] text-[#3f3478]",
  delivered: "bg-pine/15 text-pine",
  cancelled: "bg-wine/10 text-wine",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${
        STATUS_STYLES[status] ?? "bg-line text-ink"
      }`}
    >
      {statusLabel(status)}
    </span>
  );
}

export function PageHead({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="display text-4xl sm:text-[44px]">{title}</h1>
        {sub && <p className="mt-1 text-[15px] text-muted">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function Notice({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="mt-5 border border-pine/30 bg-pine/5 px-4 py-2.5 text-sm text-pine">
      {children}
    </p>
  );
}

export function EmptyState({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <div className="mt-6 border border-dashed border-ink/20 px-6 py-14 text-center">
      <p className="display text-3xl">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-[15px] leading-7 text-muted">{text}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
