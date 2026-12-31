"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { toFaDigits } from "@/lib/format";

const ITEMS = [
  { href: "/admin", label: "پیشخوان", icon: "🏠" },
  { href: "/admin/products", label: "محصولات", icon: "💎" },
  { href: "/admin/orders", label: "سفارش‌ها", icon: "🧾" },
  { href: "/admin/rate", label: "نرخ طلا", icon: "📈" },
  { href: "/admin/messages", label: "پیام‌ها", icon: "✉️" },
];

export function AdminNav({ badges }: { badges: { orders: number; messages: number } }) {
  const pathname = usePathname();

  return (
    <nav className="space-y-1">
      {ITEMS.map((item) => {
        const active = pathname === item.href;
        const badge =
          item.href === "/admin/orders"
            ? badges.orders
            : item.href === "/admin/messages"
              ? badges.messages
              : 0;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-[13px] font-bold transition ${
              active ? "bg-gold-600 text-[#241a09]" : "text-cream/80 hover:bg-white/10"
            }`}
          >
            <span className="flex items-center gap-2">
              <span>{item.icon}</span>
              {item.label}
            </span>
            {badge > 0 ? (
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
                  active ? "bg-[#241a09] text-gold-200" : "bg-gold-500 text-[#241a09]"
                }`}
              >
                {toFaDigits(badge)}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
