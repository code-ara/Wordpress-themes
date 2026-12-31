"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { STORE } from "@/lib/config";

const links = [
  { href: "/admin", label: "پیشخوان", icon: "📊" },
  { href: "/admin/products", label: "محصولات", icon: "📦" },
  { href: "/admin/products/new", label: "افزودن محصول", icon: "➕" },
  { href: "/admin/orders", label: "سفارش‌ها", icon: "🧾" },
  { href: "/", label: "مشاهده فروشگاه", icon: "🏬" },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);

  async function logout() {
    setLoggingOut(true);
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <aside className="flex w-full shrink-0 flex-col gap-4 bg-ink-900 p-5 text-white lg:sticky lg:top-0 lg:h-screen lg:w-64">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-lg">
          📱
        </span>
        <div className="leading-tight">
          <p className="text-sm font-extrabold">{STORE.name}</p>
          <p className="text-[10px] text-white/50">پیشخوان مدیریت</p>
        </div>
      </div>

      <nav className="mt-4 flex flex-row gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
              isActive(link.href)
                ? "bg-brand-500 text-white"
                : "text-white/70 hover:bg-white/10 hover:text-white"
            }`}
          >
            <span>{link.icon}</span>
            {link.label}
          </Link>
        ))}
      </nav>

      <button
        type="button"
        onClick={logout}
        disabled={loggingOut}
        className="mt-auto hidden rounded-xl border border-white/15 px-3 py-2.5 text-xs font-semibold text-white/70 transition hover:border-rose-400 hover:text-rose-300 lg:block"
      >
        {loggingOut ? "در حال خروج..." : "خروج از حساب"}
      </button>
    </aside>
  );
}
