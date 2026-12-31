"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { BoxIcon, ChartIcon, ChatIcon, ReceiptIcon } from "@/components/icons";
import { toFa } from "@/lib/format";

export function SubmitButton({
  children,
  pendingLabel = "در حال ذخیره…",
  className = "btn btn-ink",
}: {
  children: ReactNode;
  pendingLabel?: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? pendingLabel : children}
    </button>
  );
}

export function ConfirmSubmit({
  message,
  children,
  className,
  label,
}: {
  message: string;
  children: ReactNode;
  className?: string;
  label?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-label={label}
      className={className}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}

const NAV = [
  { href: "/admin", label: "پیشخوان", icon: ChartIcon, badge: null },
  { href: "/admin/orders", label: "سفارش‌ها", icon: ReceiptIcon, badge: "orders" },
  { href: "/admin/products", label: "محصولات", icon: BoxIcon, badge: null },
  { href: "/admin/reviews", label: "دیدگاه‌ها", icon: ChatIcon, badge: "reviews" },
] as const;

export function AdminNav({ counts }: { counts: { orders: number; reviews: number } }) {
  const pathname = usePathname();
  return (
    <nav aria-label="بخش‌های پیشخوان" className="flex gap-1 lg:flex-col">
      {NAV.map(({ href, label, icon: Icon, badge }) => {
        const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
        const count = badge ? counts[badge] : 0;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-[3px] px-2 py-2.5 text-sm transition-colors sm:gap-3 sm:px-3 sm:text-[15px] lg:flex-none lg:justify-start ${
              active ? "bg-tape font-semibold text-ink" : "text-white/75 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Icon className="hidden h-5 w-5 shrink-0 sm:block" />
            <span className="truncate lg:flex-1">{label}</span>
            {count > 0 && (
              <span
                className={`grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[11px] font-bold ${
                  active ? "bg-ink text-chalk" : "bg-tape text-ink"
                }`}
              >
                {toFa(count)}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
