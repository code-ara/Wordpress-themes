"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, LayoutDashboard, MessageSquare, Package, ShoppingCart, Store, Ticket, Users } from "lucide-react";
import { toFaDigits } from "@/lib/format";

type Item = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  match: (p: string) => boolean;
  badge?: number;
  sub?: { href: string; label: string; match: (p: string) => boolean }[];
};

export function AdminSidebar({ processing, pendingReviews }: { processing: number; pendingReviews: number }) {
  const pathname = usePathname();

  const items: Item[] = [
    { href: "/admin", label: "پیشخوان", icon: LayoutDashboard, match: (p) => p === "/admin" },
    { href: "/admin/posts", label: "نوشته‌ها", icon: FileText, match: (p) => p.startsWith("/admin/posts") },
    {
      href: "/admin/orders",
      label: "سفارش‌ها",
      icon: ShoppingCart,
      match: (p) => p.startsWith("/admin/orders"),
      badge: processing,
    },
    {
      href: "/admin/products",
      label: "محصولات",
      icon: Package,
      match: (p) => p.startsWith("/admin/products") || p.startsWith("/admin/categories"),
      sub: [
        {
          href: "/admin/products",
          label: "همه محصولات",
          match: (p) => p === "/admin/products" || (/^\/admin\/products\/\d+/.test(p)),
        },
        { href: "/admin/products/new", label: "افزودن محصول", match: (p) => p === "/admin/products/new" },
        { href: "/admin/categories", label: "دسته‌بندی‌ها", match: (p) => p.startsWith("/admin/categories") },
      ],
    },
    { href: "/admin/customers", label: "مشتریان", icon: Users, match: (p) => p.startsWith("/admin/customers") },
    { href: "/admin/coupons", label: "کدهای تخفیف", icon: Ticket, match: (p) => p.startsWith("/admin/coupons") },
    {
      href: "/admin/reviews",
      label: "دیدگاه‌ها",
      icon: MessageSquare,
      match: (p) => p.startsWith("/admin/reviews"),
      badge: pendingReviews,
    },
  ];

  return (
    <aside className="fixed bottom-0 start-0 top-8 z-40 w-9 overflow-y-auto bg-[#1d2327] md:w-40">
      <ul className="pt-3">
        {items.map((item) => {
          const active = item.match(pathname);
          return (
            <li key={item.href} className={active ? "bg-[#2c3338]" : ""}>
              <Link
                href={item.href}
                title={item.label}
                className={`relative flex items-center gap-2 px-2.5 py-2 text-[14px] transition md:px-3 ${
                  active ? "bg-[#2271b1] text-white" : "text-[#f0f0f1] hover:bg-[#2c3338] hover:text-[#72aee6]"
                }`}
              >
                <item.icon size={18} className="shrink-0 opacity-80" />
                <span className="hidden md:inline">{item.label}</span>
                {item.badge ? (
                  <span className="absolute end-1 top-1 rounded-full bg-[#d63638] px-1.5 text-[10px] leading-[17px] text-white md:static md:ms-auto md:text-[11px]">
                    {toFaDigits(item.badge)}
                  </span>
                ) : null}
                {active && (
                  <span className="absolute -end-px top-1/2 hidden h-0 w-0 -translate-y-1/2 border-y-8 border-e-8 border-y-transparent border-e-[#f0f0f1] md:block" />
                )}
              </Link>
              {active && item.sub && (
                <ul className="hidden py-1.5 md:block">
                  {item.sub.map((s) => (
                    <li key={s.href}>
                      <Link
                        href={s.href}
                        className={`block px-3 py-1.5 ps-9 text-[13px] transition hover:text-[#72aee6] ${
                          s.match(pathname) ? "font-semibold text-white" : "text-[#c3c4c7]"
                        }`}
                      >
                        {s.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
        <li className="mt-4 border-t border-white/10 pt-2">
          <Link
            href="/"
            target="_blank"
            title="مشاهده فروشگاه"
            className="flex items-center gap-2 px-2.5 py-2 text-[14px] text-[#f0f0f1] transition hover:bg-[#2c3338] hover:text-[#72aee6] md:px-3"
          >
            <Store size={18} className="shrink-0 opacity-80" />
            <span className="hidden md:inline">مشاهده فروشگاه</span>
          </Link>
        </li>
      </ul>
    </aside>
  );
}
